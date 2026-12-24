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

                content: messages.content,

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


        // ================= RESPONSE =================

        return NextResponse.json(
            {
                data: projectMessages
            },
            { status: 200 }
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
                content: parsed.data.content
            })
            .returning();


        // ================= RESPONSE =================

        return NextResponse.json(
            {
                message: "Message sent successfully",

                data: {
                    ...newMessage,
                    senderName: sender.name,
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