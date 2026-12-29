
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/drizzle";

import {
    messages,
    projectMembers,
    users
} from "@/drizzle/schema";

import { auth } from "@/auth";
import { eq, and, asc } from "drizzle-orm";
import z from "zod";


// ================= VALIDATION =================

const messageSchema = z.object({

    content: z.string()
        .trim()
        .min(1, "Message cannot be empty")
        .max(5000, "Message is too long")

});


// ================= FETCH MESSAGES =================

export async function GET(
    request: NextRequest,
    { params }: {
        params: Promise<{ projectId: string }>
    }
) {

    try {

        // ================= AUTHENTICATION =================

        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        const userId = session.user.id;
        const { projectId } = await params;


        // ================= VALIDATE PROJECT =================

        if (!z.uuid().safeParse(projectId).success) {
            return NextResponse.json(
                { message: "Invalid project ID" },
                { status: 400 }
            );
        }


        // ================= AUTHORIZATION =================

        const [membership] = await db
            .select({
                userId: projectMembers.userId
            })
            .from(projectMembers)
            .where(
                and(
                    eq(projectMembers.projectId, projectId),
                    eq(projectMembers.userId, userId)
                )
            )
            .limit(1);

        if (!membership) {
            return NextResponse.json(
                { message: "You are not a project member" },
                { status: 403 }
            );
        }


        // ================= FETCH MESSAGES =================

        const projectMessages = await db
            .select({

                id: messages.id,

                projectId: messages.projectId,

                senderId: messages.senderId,

                senderName: users.name,

                senderImage: users.image,

                type: messages.type,

                content: messages.content,

                metadata: messages.metadata,

                externalEventId: messages.externalEventId,

                createdAt: messages.createdAt

            })
            .from(messages)
            .leftJoin(
                users,
                eq(messages.senderId, users.id)
            )
            .where(
                eq(messages.projectId, projectId)
            )
            .orderBy(
                asc(messages.createdAt),
                asc(messages.id)
            );


        // ================= FORMAT MESSAGES =================

        const formattedMessages = projectMessages.map(
            (message) => {

                const isGitHubMessage =
                    message.type === "github_push" ||
                    message.type === "github_pull_request";

                return {

                    ...message,

                    senderName: isGitHubMessage
                        ? "GitHub"
                        : message.senderId === null
                            ? "Deleted User"
                            : message.senderName ?? "Unknown User",

                    senderImage: isGitHubMessage
                        ? null
                        : message.senderImage

                };

            }
        );


        // ================= RESPONSE =================

        return NextResponse.json(
            {
                data: formattedMessages
            },
            {
                status: 200,
                headers: {
                    "Cache-Control": "private, no-store"
                }
            }
        );

    } catch (error) {

        console.error("FETCH MESSAGES ERROR:", error);

        return NextResponse.json(
            { message: "Failed to fetch messages" },
            { status: 500 }
        );

    }
}


// ================= SEND MESSAGE =================

export async function POST(
    request: NextRequest,
    { params }: {
        params: Promise<{ projectId: string }>
    }
) {

    try {

        // ================= AUTHENTICATION =================

        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        const userId = session.user.id;
        const { projectId } = await params;


        // ================= VALIDATE PROJECT =================

        if (!z.uuid().safeParse(projectId).success) {
            return NextResponse.json(
                { message: "Invalid project ID" },
                { status: 400 }
            );
        }


        // ================= VALIDATE BODY =================

        const body = await request.json().catch(() => null);

        const parsed = messageSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { message: parsed.error.issues[0].message },
                { status: 400 }
            );
        }


        // ================= AUTHORIZATION =================

        const [membership] = await db
            .select({
                userId: projectMembers.userId
            })
            .from(projectMembers)
            .where(
                and(
                    eq(projectMembers.projectId, projectId),
                    eq(projectMembers.userId, userId)
                )
            )
            .limit(1);

        if (!membership) {
            return NextResponse.json(
                { message: "You are not a project member" },
                { status: 403 }
            );
        }


        // ================= GET SENDER =================

        const [sender] = await db
            .select({
                name: users.name,
                image: users.image
            })
            .from(users)
            .where(eq(users.id, userId))
            .limit(1);

        if (!sender) {
            return NextResponse.json(
                { message: "User not found" },
                { status: 404 }
            );
        }


        // ================= INSERT MESSAGE =================

        const [newMessage] = await db
            .insert(messages)
            .values({

                projectId,

                senderId: userId,

                type: "text",

                content: parsed.data.content,

                metadata: null,

                externalEventId: null

            })
            .returning();


        // ================= RESPONSE =================

        return NextResponse.json(
            {
                message: "Message sent successfully",

                data: {
                    ...newMessage,
                    senderName: sender.name ?? "Unknown User",
                    senderImage: sender.image
                }
            },
            { status: 201 }
        );

    } catch (error) {

        console.error("SEND MESSAGE ERROR:", error);

        return NextResponse.json(
            { message: "Failed to send message" },
            { status: 500 }
        );

    }
}
