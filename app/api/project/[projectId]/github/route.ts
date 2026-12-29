
import {
    NextRequest,
    NextResponse
} from "next/server";

import { auth } from "@/auth";
import { db } from "@/drizzle";

import {
    projects,
    projectMembers,
    githubIntegrations
} from "@/drizzle/schema";

import { eq, and } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import z from "zod";


// ================= TYPES =================

interface Props {
    params: Promise<{
        projectId: string;
    }>;
}

interface GitHubRepository {
    id: number;
    full_name: string;
    html_url: string;
    private: boolean;
}


// ================= VALIDATION =================

const projectIdSchema = z.string().uuid();

const repoSchema = z.object({

    repoLink: z.string()
        .trim()
        .regex(
            /^https:\/\/github\.com\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+\/?$/,
            "Invalid GitHub repository URL"
        )

});


// ================= RESPONSE HELPER =================

function jsonResponse(
    data: unknown,
    status = 200
) {

    return NextResponse.json(data, {

        status,

        headers: {
            "Cache-Control": "private, no-store"
        }

    });

}


// ================= WEBHOOK URL =================

function getWebhookUrl(integrationId: string) {

    const appUrl = process.env.APP_URL;

    if (!appUrl) {
        throw new Error("APP_URL is not configured");
    }

    return `${appUrl.replace(/\/+$/, "")}/api/github/webhook/${integrationId}`;

}


// ================= AUTHORIZATION =================

async function authorizeOwner(params: Props["params"]) {

    const session = await auth();

    if (!session?.user?.id) {

        return {
            success: false as const,
            response: jsonResponse(
                { message: "Unauthorized" },
                401
            )
        };

    }

    const { projectId } = await params;

    if (!projectIdSchema.safeParse(projectId).success) {

        return {
            success: false as const,
            response: jsonResponse(
                { message: "Invalid project ID" },
                400
            )
        };

    }

    const [membership] = await db
        .select({
            role: projectMembers.role
        })
        .from(projectMembers)
        .where(
            and(
                eq(projectMembers.projectId, projectId),
                eq(projectMembers.userId, session.user.id),
                eq(projectMembers.role, "owner")
            )
        )
        .limit(1);

    if (!membership) {

        return {
            success: false as const,
            response: jsonResponse(
                {
                    message:
                        "Only the project owner can manage GitHub integration"
                },
                403
            )
        };

    }

    return {
        success: true as const,
        projectId
    };

}


// ================= GET INTEGRATION =================

export async function GET(
    request: NextRequest,
    { params }: Props
) {

    try {

        // ================= AUTHORIZATION =================

        const authorization = await authorizeOwner(params);

        if (!authorization.success) {
            return authorization.response;
        }

        const { projectId } = authorization;


        // ================= GET EXISTING INTEGRATION =================

        const [integration] = await db
            .select({

                id: githubIntegrations.id,

                repositoryId:
                    githubIntegrations.repositoryId,

                webhookSecret:
                    githubIntegrations.webhookSecret,

                isActive:
                    githubIntegrations.isActive,

                createdAt:
                    githubIntegrations.createdAt,

                repoLink:
                    projects.repoLink

            })
            .from(githubIntegrations)
            .innerJoin(
                projects,
                eq(
                    githubIntegrations.projectId,
                    projects.id
                )
            )
            .where(
                eq(githubIntegrations.projectId, projectId)
            )
            .limit(1);


        // ================= NOT CONNECTED =================

        if (!integration) {

            return jsonResponse({

                message: "No repository connected",

                status: "not_connected",

                data: null

            });

        }


        // ================= REPOSITORY NAME =================

        const repository = integration.repoLink
            ? new URL(integration.repoLink)
                .pathname
                .replace(/^\/|\/$/g, "")
            : null;


        // ================= INTEGRATION STATUS =================

        const status = integration.isActive
            ? "connected"
            : "pending";


        // ================= RESPONSE =================

        return jsonResponse({

            message: "Integration retrieved successfully",

            status,

            data: {

                id: integration.id,

                repositoryId: integration.repositoryId,

                repository,

                repoLink: integration.repoLink,

                webhookUrl:
                    getWebhookUrl(integration.id),

                webhookSecret:
                    integration.webhookSecret,

                isActive:
                    integration.isActive,

                createdAt:
                    integration.createdAt

            }

        });

    } catch (error) {

        console.error(
            "GET GITHUB INTEGRATION ERROR:",
            error
        );

        return jsonResponse(
            { message: "Internal server error" },
            500
        );

    }

}


// ================= ADD REPOSITORY =================

export async function POST(
    request: NextRequest,
    { params }: Props
) {

    try {

        // ================= AUTHORIZATION =================

        const authorization = await authorizeOwner(params);

        if (!authorization.success) {
            return authorization.response;
        }

        const { projectId } = authorization;


        // ================= VALIDATE BODY =================

        const body = await request.json()
            .catch(() => null);

        const parsed = repoSchema.safeParse(body);

        if (!parsed.success) {

            return jsonResponse(
                {
                    message: "Invalid GitHub repository URL"
                },
                400
            );

        }

        const { repoLink } = parsed.data;


        // ================= CHECK EXISTING INTEGRATION =================

        const [existingIntegration] = await db
            .select({

                id: githubIntegrations.id,

                isActive:
                    githubIntegrations.isActive

            })
            .from(githubIntegrations)
            .where(
                eq(githubIntegrations.projectId, projectId)
            )
            .limit(1);

        if (existingIntegration) {

            return jsonResponse(
                {

                    message: existingIntegration.isActive
                        ? "A repository is already connected"
                        : "Repository setup is incomplete. Resume webhook configuration.",

                    status: existingIntegration.isActive
                        ? "connected"
                        : "pending"

                },
                409
            );

        }


        // ================= EXTRACT REPOSITORY =================

        const url = new URL(repoLink);

        const [owner, repository] = url.pathname
            .split("/")
            .filter(Boolean);

        const repoName = repository?.replace(/\.git$/, "");

        if (
            !owner ||
            !repoName ||
            [".", ".."].includes(owner) ||
            [".", ".."].includes(repoName)
        ) {

            return jsonResponse(
                { message: "Invalid repository URL" },
                400
            );

        }


        // ================= VERIFY GITHUB REPOSITORY =================

        const githubResponse = await fetch(

            `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}`,

            {

                headers: {
                    Accept: "application/vnd.github+json",
                    "User-Agent": "DevTrellis"
                },

                cache: "no-store",

                signal: AbortSignal.timeout(10000)

            }

        );

        if (githubResponse.status === 404) {

            return jsonResponse(
                {
                    message:
                        "Repository not found or repository is private"
                },
                404
            );

        }

        if (!githubResponse.ok) {

            return jsonResponse(
                {
                    message: "Could not verify GitHub repository"
                },
                502
            );

        }

        const githubRepo: GitHubRepository =
            await githubResponse.json();


        // ================= CHECK APP URL =================

        if (!process.env.APP_URL) {

            return jsonResponse(
                { message: "Webhook URL is not configured" },
                500
            );

        }


        // ================= GENERATE WEBHOOK SECRET =================

        const webhookSecret = randomBytes(32)
            .toString("hex");


        // ================= DATABASE TRANSACTION =================

        const integration = await db.transaction(async (tx) => {

            const [newIntegration] = await tx
                .insert(githubIntegrations)
                .values({

                    projectId,

                    repositoryId: githubRepo.id,

                    webhookSecret,

                    isActive: false

                })
                .onConflictDoNothing({
                    target: githubIntegrations.projectId
                })
                .returning({

                    id: githubIntegrations.id,

                    repositoryId:
                        githubIntegrations.repositoryId,

                    isActive:
                        githubIntegrations.isActive

                });

            if (!newIntegration) {
                return null;
            }

            await tx
                .update(projects)
                .set({
                    repoLink: githubRepo.html_url
                })
                .where(
                    eq(projects.id, projectId)
                );

            return newIntegration;

        });

        if (!integration) {

            return jsonResponse(
                {
                    message:
                        "Repository integration already exists. Reload its status."
                },
                409
            );

        }


        // ================= RESPONSE =================

        return jsonResponse(
            {

                message: "Repository added successfully",

                status: "pending",

                data: {

                    id: integration.id,

                    repositoryId: githubRepo.id,

                    repository: githubRepo.full_name,

                    repoLink: githubRepo.html_url,

                    webhookUrl:
                        getWebhookUrl(integration.id),

                    webhookSecret,

                    isActive: integration.isActive

                }

            },
            201
        );

    } catch (error) {

        console.error(
            "ADD REPOSITORY ERROR:",
            error
        );

        return jsonResponse(
            { message: "Internal server error" },
            500
        );

    }

}


// ================= DELETE INTEGRATION =================

export async function DELETE(
    request: NextRequest,
    { params }: Props
) {

    try {

        // ================= AUTHORIZATION =================

        const authorization = await authorizeOwner(params);

        if (!authorization.success) {
            return authorization.response;
        }

        const { projectId } = authorization;


        // ================= DATABASE TRANSACTION =================

        const deleted = await db.transaction(async (tx) => {

            const [integration] = await tx
                .delete(githubIntegrations)
                .where(
                    eq(
                        githubIntegrations.projectId,
                        projectId
                    )
                )
                .returning({
                    id: githubIntegrations.id
                });

            if (!integration) {
                return false;
            }


            // ================= REMOVE REPOSITORY LINK =================

            await tx
                .update(projects)
                .set({
                    repoLink: null
                })
                .where(
                    eq(projects.id, projectId)
                );

            return true;

        });


        // ================= INTEGRATION NOT FOUND =================

        if (!deleted) {

            return jsonResponse(
                {
                    message: "No repository integration found"
                },
                404
            );

        }


        // ================= RESPONSE =================

        return jsonResponse({

            message: "Repository disconnected successfully",

            status: "not_connected",

            data: null

        });

    } catch (error) {

        console.error(
            "DELETE GITHUB INTEGRATION ERROR:",
            error
        );

        return jsonResponse(
            { message: "Internal server error" },
            500
        );

    }

}
