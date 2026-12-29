import {
    NextRequest,
    NextResponse
} from "next/server";

import { db } from "@/drizzle";

import {
    githubIntegrations,
    messages
} from "@/drizzle/schema";

import { eq } from "drizzle-orm";

import {
    createHmac,
    timingSafeEqual
} from "node:crypto";

import z from "zod";


// ================= TYPES =================

interface Props {
    params: Promise<{
        integrationId: string;
    }>;
}


// ================= VALIDATION =================

const integrationIdSchema = z.string().uuid();

const repositorySchema = z.object({

    id: z.number().int().positive(),

    full_name: z.string(),

    html_url: z.string()

});

const baseEventSchema = z.object({

    repository: repositorySchema,

    sender: z.object({
        login: z.string()
    })

});

const pushEventSchema = baseEventSchema.extend({

    ref: z.string(),

    deleted: z.boolean().optional(),

    compare: z.string().optional(),

    commits: z.array(
        z.object({

            id: z.string(),

            message: z.string(),

            url: z.string(),

            author: z.object({
                name: z.string()
            })

        })
    )

});

const pullRequestEventSchema = baseEventSchema.extend({

    action: z.string(),

    number: z.number().int(),

    pull_request: z.object({

        title: z.string(),

        html_url: z.string(),

        merged: z.boolean().optional(),

        head: z.object({
            ref: z.string()
        }),

        base: z.object({
            ref: z.string()
        })

    })

});


// ================= VERIFY SIGNATURE =================

function verifySignature(
    payload: Buffer,
    signature: string,
    secret: string
): boolean {

    if (!/^sha256=[a-f0-9]{64}$/i.test(signature)) {

        return false;

    }

    const expectedSignature = createHmac(
        "sha256",
        secret
    )
        .update(payload)
        .digest();

    const receivedSignature = Buffer.from(
        signature.slice(7),
        "hex"
    );

    if (
        expectedSignature.length !==
        receivedSignature.length
    ) {

        return false;

    }

    return timingSafeEqual(
        expectedSignature,
        receivedSignature
    );

}


// ================= WEBHOOK HANDLER =================

export async function POST(
    request: NextRequest,
    { params }: Props
) {

    try {

        // ================= VALIDATE INTEGRATION ID =================

        const { integrationId } = await params;

        if (
            !integrationIdSchema
                .safeParse(integrationId).success
        ) {

            return NextResponse.json(
                { message: "Invalid integration ID" },
                { status: 400 }
            );

        }


        // ================= GET GITHUB HEADERS =================

        const signature = request.headers.get(
            "x-hub-signature-256"
        );

        const event = request.headers.get(
            "x-github-event"
        );

        const deliveryId = request.headers.get(
            "x-github-delivery"
        );

        if (!signature || !event || !deliveryId) {

            return NextResponse.json(
                { message: "Missing webhook headers" },
                { status: 400 }
            );

        }


        // ================= GET INTEGRATION =================

        const [integration] = await db
            .select({

                id: githubIntegrations.id,

                projectId:
                    githubIntegrations.projectId,

                repositoryId:
                    githubIntegrations.repositoryId,

                webhookSecret:
                    githubIntegrations.webhookSecret,

                isActive:
                    githubIntegrations.isActive

            })
            .from(githubIntegrations)
            .where(
                eq(
                    githubIntegrations.id,
                    integrationId
                )
            )
            .limit(1);

        if (!integration) {

            return NextResponse.json(
                { message: "Integration not found" },
                { status: 404 }
            );

        }


        // ================= READ RAW PAYLOAD =================

        const rawBody = Buffer.from(
            await request.arrayBuffer()
        );


        // ================= VERIFY SIGNATURE =================

        const isValidSignature = verifySignature(

            rawBody,

            signature,

            integration.webhookSecret

        );

        if (!isValidSignature) {

            return NextResponse.json(
                { message: "Invalid webhook signature" },
                { status: 401 }
            );

        }


        // ================= PARSE PAYLOAD =================

        let payload: unknown;

        try {

            const contentType =
                request.headers.get("content-type") ?? "";

            const body = rawBody.toString("utf8");

            if (
                contentType.includes(
                    "application/x-www-form-urlencoded"
                )
            ) {

                const form = new URLSearchParams(body);

                const jsonPayload = form.get("payload");

                if (!jsonPayload) {

                    return NextResponse.json(
                        { message: "Missing payload field" },
                        { status: 400 }
                    );

                }

                payload = JSON.parse(jsonPayload);

            } else {

                payload = JSON.parse(body);

            }

        } catch {

            return NextResponse.json(
                { message: "Invalid JSON payload" },
                { status: 400 }
            );

        }

        // ================= VERIFY REPOSITORY =================

        const parsedBase =
            baseEventSchema.safeParse(payload);

        if (!parsedBase.success) {

            return NextResponse.json(
                { message: "Invalid webhook payload" },
                { status: 400 }
            );

        }

        if (
            parsedBase.data.repository.id !==
            integration.repositoryId
        ) {

            return NextResponse.json(
                { message: "Repository mismatch" },
                { status: 403 }
            );

        }


        // ================= PING EVENT =================

        if (event === "ping") {

            await db
                .update(githubIntegrations)
                .set({
                    isActive: true
                })
                .where(
                    eq(
                        githubIntegrations.id,
                        integrationId
                    )
                );

            return NextResponse.json(
                {
                    message: "Webhook activated successfully"
                },
                { status: 200 }
            );

        }


        // ================= CHECK ACTIVE STATUS =================

        if (!integration.isActive) {

            return NextResponse.json(
                { message: "Integration is not active" },
                { status: 403 }
            );

        }


        // ================= PUSH EVENT =================

        if (event === "push") {

            const parsed =
                pushEventSchema.safeParse(payload);

            if (!parsed.success) {

                return NextResponse.json(
                    { message: "Invalid push event" },
                    { status: 400 }
                );

            }

            const data = parsed.data;


            // Ignore deleted branches, tags and empty pushes

            if (
                data.deleted ||
                !data.ref.startsWith("refs/heads/") ||
                data.commits.length === 0
            ) {

                return NextResponse.json({
                    message: "Push event ignored"
                });

            }

            const branch = data.ref.replace(
                "refs/heads/",
                ""
            );

            const commits = data.commits.map(
                (commit) => ({

                    sha: commit.id,

                    message: commit.message,

                    url: commit.url,

                    author: commit.author.name

                })
            );

            const content =
                `${data.sender.login} pushed ` +
                `${commits.length} ` +
                `${commits.length === 1 ? "commit" : "commits"} ` +
                `to ${branch}`;


            // Insert GitHub activity message

            await db
                .insert(messages)
                .values({

                    projectId: integration.projectId,

                    senderId: null,

                    type: "github_push",

                    content,

                    externalEventId: deliveryId,

                    metadata: {

                        repository:
                            data.repository.full_name,

                        actor: data.sender.login,

                        branch,

                        commits,

                        compareUrl: data.compare ?? null

                    }

                })
                .onConflictDoNothing({

                    target: [
                        messages.projectId,
                        messages.externalEventId
                    ]

                });

            return NextResponse.json({

                message: "Push event processed"

            });

        }


        // ================= PULL REQUEST EVENT =================

        if (event === "pull_request") {

            const parsed =
                pullRequestEventSchema.safeParse(payload);

            if (!parsed.success) {

                return NextResponse.json(
                    { message: "Invalid pull request event" },
                    { status: 400 }
                );

            }

            const data = parsed.data;

            const allowedActions = [

                "opened",
                "closed",
                "reopened"

            ];

            if (!allowedActions.includes(data.action)) {

                return NextResponse.json({

                    message: "Pull request action ignored"

                });

            }


            // Differentiate closed and merged PRs

            const action =

                data.action === "closed" &&
                    data.pull_request.merged

                    ? "merged"

                    : data.action;


            const content =
                `${data.sender.login} ${action} ` +
                `pull request #${data.number}`;


            // Insert GitHub activity message

            await db
                .insert(messages)
                .values({

                    projectId: integration.projectId,

                    senderId: null,

                    type: "github_pull_request",

                    content,

                    externalEventId: deliveryId,

                    metadata: {

                        repository:
                            data.repository.full_name,

                        actor: data.sender.login,

                        number: data.number,

                        title: data.pull_request.title,

                        action,

                        merged:
                            data.pull_request.merged ?? false,

                        url: data.pull_request.html_url,

                        head: data.pull_request.head.ref,

                        base: data.pull_request.base.ref

                    }

                })
                .onConflictDoNothing({

                    target: [
                        messages.projectId,
                        messages.externalEventId
                    ]

                });

            return NextResponse.json({

                message: "Pull request event processed"

            });

        }


        // ================= UNSUPPORTED EVENT =================

        return NextResponse.json({

            message: "Event ignored"

        });


    } catch (error) {

        console.error(
            "GITHUB WEBHOOK ERROR:",
            error
        );

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );

    }

}

