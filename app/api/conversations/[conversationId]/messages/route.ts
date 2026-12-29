
import {
    NextRequest,
    NextResponse,
    connection
} from "next/server";

import { auth } from "@/auth";
import { db } from "@/drizzle";

import {
    users,
    directConversations,
    directMessages,
    userBlocks
} from "@/drizzle/schema";

import { eq, and, or, asc, sql } from "drizzle-orm";
import z from "zod";


// ================= TYPES =================

interface Props {
    params: Promise<{
        conversationId: string;
    }>;
}


// ================= VALIDATION =================

const conversationIdSchema = z.string().uuid();

const messageSchema = z.object({

    content: z.string()
        .trim()
        .min(1, "Message cannot be empty")
        .max(4000, "Message is too long")

});


// ================= GET DIRECT MESSAGES =================

export async function GET(
    request: NextRequest,
    { params }: Props
) {

    await connection();

    try {

        // ================= AUTHENTICATION =================

        const session = await auth();

        if (!session?.user?.id) {

            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );

        }

        const currentUserId = session.user.id;


        // ================= VALIDATE PARAMS =================

        const { conversationId } = await params;

        const parsed = conversationIdSchema.safeParse(
            conversationId
        );

        if (!parsed.success) {

            return NextResponse.json(
                { message: "Invalid conversation ID" },
                { status: 400 }
            );

        }


        // ================= CHECK PARTICIPATION =================

        const [conversation] = await db
            .select({
                id: directConversations.id
            })
            .from(directConversations)
            .where(
                and(
                    eq(directConversations.id, conversationId),
                    or(
                        eq(directConversations.userOneId, currentUserId),
                        eq(directConversations.userTwoId, currentUserId)
                    )
                )
            )
            .limit(1);

        if (!conversation) {

            return NextResponse.json(
                { message: "Conversation not found" },
                { status: 404 }
            );

        }


        // ================= FETCH MESSAGES =================

        const messages = await db
            .select({

                id: directMessages.id,

                senderId: directMessages.senderId,

                content: directMessages.content,

                createdAt: directMessages.createdAt,

                readAt: directMessages.readAt

            })
            .from(directMessages)
            .where(
                eq(
                    directMessages.conversationId,
                    conversationId
                )
            )
            .orderBy(
                asc(directMessages.createdAt),
                asc(directMessages.id)
            );


        // ================= RESPONSE =================

        return NextResponse.json({

            success: true,

            messages

        }, {
            headers: {
                "Cache-Control": "private, no-store"
            }
        });


    } catch (error) {

        console.error("GET DIRECT MESSAGES ERROR:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );

    }

}


// ================= SEND DIRECT MESSAGE =================

export async function POST(
    request: NextRequest,
    { params }: Props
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

        const currentUserId =
            session.user.id.toLowerCase();


        // ================= VALIDATE PARAMS =================

        const { conversationId } = await params;

        const parsedId = conversationIdSchema.safeParse(
            conversationId
        );

        if (!parsedId.success) {

            return NextResponse.json(
                { message: "Invalid conversation ID" },
                { status: 400 }
            );

        }


        // ================= VALIDATE BODY =================

        const body = await request.json().catch(() => null);

        const parsed = messageSchema.safeParse(body);

        if (!parsed.success) {

            return NextResponse.json(
                {
                    message:
                        parsed.error.issues[0]?.message ||
                        "Invalid message"
                },
                { status: 400 }
            );

        }

        const { content } = parsed.data;


        // ================= TRANSACTION =================

        const result = await db.transaction(async (tx) => {

            // ================= CHECK CURRENT USER =================

            const [currentUser] = await tx
                .select({
                    id: users.id
                })
                .from(users)
                .where(eq(users.id, currentUserId))
                .limit(1);

            if (!currentUser) {

                return {
                    status: 401,
                    message: "Unauthorized"
                };

            }


            // ================= CHECK CONVERSATION =================

            const [conversation] = await tx
                .select()
                .from(directConversations)
                .where(
                    and(
                        eq(directConversations.id, conversationId),
                        or(
                            eq(directConversations.userOneId, currentUserId),
                            eq(directConversations.userTwoId, currentUserId)
                        )
                    )
                )
                .limit(1);

            if (!conversation) {

                return {
                    status: 404,
                    message: "Conversation not found"
                };

            }


            // ================= SORT USER IDS =================

            const [userOneId, userTwoId] = [

                conversation.userOneId,
                conversation.userTwoId

            ].sort();


            // ================= ADVISORY LOCK =================

            await tx.execute(sql`
                SELECT pg_advisory_xact_lock(
                    hashtextextended(
                        ${`${userOneId}:${userTwoId}`}::text,
                        0
                    )
                )
            `);


            // ================= RECHECK CONVERSATION =================

            const [activeConversation] = await tx
                .select({
                    id: directConversations.id
                })
                .from(directConversations)
                .where(
                    and(
                        eq(directConversations.id, conversationId),
                        eq(directConversations.userOneId, userOneId),
                        eq(directConversations.userTwoId, userTwoId)
                    )
                )
                .for("update")
                .limit(1);

            if (!activeConversation) {

                return {
                    status: 404,
                    message: "Conversation not found"
                };

            }


            // ================= CHECK BLOCKING =================

            const [block] = await tx
                .select({
                    blockerId: userBlocks.blockerId
                })
                .from(userBlocks)
                .where(
                    or(
                        and(
                            eq(userBlocks.blockerId, userOneId),
                            eq(userBlocks.blockedId, userTwoId)
                        ),
                        and(
                            eq(userBlocks.blockerId, userTwoId),
                            eq(userBlocks.blockedId, userOneId)
                        )
                    )
                )
                .limit(1);

            if (block) {

                return {
                    status: 403,
                    message: "Communication unavailable"
                };

            }


            // ================= INSERT MESSAGE =================

            const [newMessage] = await tx
                .insert(directMessages)
                .values({

                    conversationId,

                    senderId: currentUserId,

                    content

                })
                .returning({

                    id: directMessages.id,

                    senderId: directMessages.senderId,

                    content: directMessages.content,

                    createdAt: directMessages.createdAt,

                    readAt: directMessages.readAt

                });


            return {

                status: 201,

                message: "Message sent successfully",

                data: newMessage

            };

        });


        // ================= RESPONSE =================

        return NextResponse.json(
            {
                success: result.status === 201,
                message: result.message,
                data: result.data
            },
            { status: result.status }
        );


    } catch (error) {

        console.error("SEND DIRECT MESSAGE ERROR:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );

    }

}
