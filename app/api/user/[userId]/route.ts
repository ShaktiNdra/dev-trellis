import {
    NextRequest,
    NextResponse,
    connection
} from "next/server";

import { auth } from "@/auth";
import { db } from "@/drizzle";

import {
    users,
    messageRequests,
    directConversations,
    userBlocks
} from "@/drizzle/schema";

import { eq, and, or } from "drizzle-orm";
import z from "zod";


// ================= TYPES =================

interface Props {
    params: Promise<{
        userId: string;
    }>;
}


// ================= VALIDATION =================

const userIdSchema = z.string().uuid();


// ================= GET CONNECTION =================

export async function GET(
    request: NextRequest,
    { params }: Props
) {

    // Render at request time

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

        const currentUserId = session.user.id.toLowerCase();


        // ================= VALIDATE PARAMS =================

        const { userId } = await params;

        const parsed = userIdSchema.safeParse(userId);

        if (!parsed.success) {

            return NextResponse.json(
                { message: "Invalid user ID" },
                { status: 400 }
            );

        }

        const selectedUserId = parsed.data.toLowerCase();


        // ================= PREVENT SELF CONNECTION =================

        if (currentUserId === selectedUserId) {

            return NextResponse.json(
                { message: "Cannot connect with yourself" },
                { status: 400 }
            );

        }


        // ================= CHECK CURRENT USER =================

        const [currentUser] = await db
            .select({
                id: users.id
            })
            .from(users)
            .where(eq(users.id, currentUserId))
            .limit(1);

        if (!currentUser) {

            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );

        }


        // ================= CHECK SELECTED USER =================

        const [selectedUser] = await db
            .select({
                id: users.id
            })
            .from(users)
            .where(eq(users.id, selectedUserId))
            .limit(1);

        if (!selectedUser) {

            return NextResponse.json(
                { message: "User not found" },
                { status: 404 }
            );

        }


        // ================= SORT USER IDS =================

        const [userOneId, userTwoId] = [
            currentUserId,
            selectedUserId
        ].sort();


        // ================= CHECK BLOCK STATUS =================
        const blocks = await db
            .select({
                blockerId: userBlocks.blockerId,
                blockedId: userBlocks.blockedId
            })
            .from(userBlocks)
            .where(
                or(
                    and(
                        eq(userBlocks.blockerId, currentUserId),
                        eq(userBlocks.blockedId, selectedUserId)
                    ),
                    and(
                        eq(userBlocks.blockerId, selectedUserId),
                        eq(userBlocks.blockedId, currentUserId)
                    )
                )
            );



        // ================= CHECK BLOCK OWNER =================

        const blockedByMe = blocks.some(
            block => block.blockerId === currentUserId
        );


        // ================= BLOCKED RESPONSE =================

        if (blocks.length > 0) {

            return NextResponse.json({

                success: true,

                connection: {

                    status: "blocked",

                    conversationId: null,

                    requestId: null,

                    blockedByMe

                }

            }, {
                headers: {
                    "Cache-Control": "private, no-store"
                }
            });

        }

        // ================= CHECK CONVERSATION =================

        const [conversation] = await db
            .select({
                id: directConversations.id
            })
            .from(directConversations)
            .where(
                and(
                    eq(directConversations.userOneId, userOneId),
                    eq(directConversations.userTwoId, userTwoId)
                )
            )
            .limit(1);

        if (conversation) {

            return NextResponse.json({

                success: true,

                connection: {
                    status: "connected",
                    conversationId: conversation.id,
                    requestId: null
                }

            }, {
                headers: {
                    "Cache-Control": "private, no-store"
                }
            });

        }


        // ================= CHECK PENDING REQUEST =================

        const [pendingRequest] = await db
            .select({
                id: messageRequests.id,
                senderId: messageRequests.senderId,
                receiverId: messageRequests.receiverId
            })
            .from(messageRequests)
            .where(
                and(
                    eq(messageRequests.status, "pending"),
                    or(
                        and(
                            eq(messageRequests.senderId, currentUserId),
                            eq(messageRequests.receiverId, selectedUserId)
                        ),
                        and(
                            eq(messageRequests.senderId, selectedUserId),
                            eq(messageRequests.receiverId, currentUserId)
                        )
                    )
                )
            )
            .limit(1);


        // ================= PENDING CONNECTION =================

        if (pendingRequest) {

            const status =
                pendingRequest.senderId === currentUserId
                    ? "pending_outgoing"
                    : "pending_incoming";

            return NextResponse.json({

                success: true,

                connection: {
                    status,
                    conversationId: null,
                    requestId: pendingRequest.id,
                    blockedByMe: false
                }

            }, {
                headers: {
                    "Cache-Control": "private, no-store"
                }
            });

        }


        // ================= NO CONNECTION =================

        return NextResponse.json({

            success: true,

            connection: {
                status: "none",
                conversationId: null,
                requestId: null,
                blockedByMe: false
            }

        }, {
            headers: {
                "Cache-Control": "private, no-store"
            }
        });


    } catch (error) {

        console.error("USER CONNECTION API ERROR:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );

    }

}