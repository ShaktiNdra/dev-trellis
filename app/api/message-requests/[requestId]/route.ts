import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/auth";
import { db } from "@/drizzle";

import {
    users,
    messageRequests,
    directConversations,
    userBlocks
} from "@/drizzle/schema";

import { eq, and, or, sql } from "drizzle-orm";
import z from "zod";


// ================= TYPES =================

interface Props {
    params: Promise<{
        requestId: string;
    }>;
}


// ================= VALIDATION =================

const requestIdSchema = z.string().uuid();

const actionSchema = z.object({

    action: z.enum([
        "accept",
        "reject",
        "cancel"
    ])

});


// ================= UPDATE REQUEST =================

export async function PATCH(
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

        const { requestId } = await params;

        const parsedId =
            requestIdSchema.safeParse(requestId);

        if (!parsedId.success) {

            return NextResponse.json(
                { message: "Invalid request ID" },
                { status: 400 }
            );

        }


        // ================= VALIDATE BODY =================

        const body = await request.json()
            .catch(() => null);

        const parsed = actionSchema.safeParse(body);

        if (!parsed.success) {

            return NextResponse.json(
                { message: "Invalid action" },
                { status: 400 }
            );

        }

        const { action } = parsed.data;


        // ================= TRANSACTION =================

        const result = await db.transaction(async (tx) => {

            // ================= CHECK CURRENT USER =================

            const [currentUser] = await tx
                .select({ id: users.id })
                .from(users)
                .where(eq(users.id, currentUserId))
                .limit(1);

            if (!currentUser) {

                return {
                    status: 401,
                    message: "Unauthorized"
                };

            }


            // ================= FIND REQUEST =================

            const [initialRequest] = await tx
                .select()
                .from(messageRequests)
                .where(
                    and(
                        eq(messageRequests.id, requestId),
                        or(
                            eq(messageRequests.senderId, currentUserId),
                            eq(messageRequests.receiverId, currentUserId)
                        )
                    )
                )
                .limit(1);

            if (!initialRequest) {

                return {
                    status: 404,
                    message: "Request not found"
                };

            }


            // ================= SORT USER IDS =================

            const [userOneId, userTwoId] = [
                initialRequest.senderId,
                initialRequest.receiverId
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


            // ================= RECHECK REQUEST =================

            const [existingRequest] = await tx
                .select()
                .from(messageRequests)
                .where(eq(messageRequests.id, requestId))
                .for("update")
                .limit(1);

            if (!existingRequest) {

                return {
                    status: 404,
                    message: "Request not found"
                };

            }


            // ================= CHECK AUTHORIZATION =================

            if (
                action === "cancel" &&
                existingRequest.senderId !== currentUserId
            ) {

                return {
                    status: 403,
                    message: "Only the sender can cancel"
                };

            }

            if (
                (action === "accept" || action === "reject") &&
                existingRequest.receiverId !== currentUserId
            ) {

                return {
                    status: 403,
                    message: "Only the receiver can accept or reject"
                };

            }


            // ================= CHECK STATUS =================

            if (existingRequest.status !== "pending") {

                return {
                    status: 409,
                    message: "Request is no longer pending"
                };

            }


            // ================= ACCEPT REQUEST =================

            if (action === "accept") {

                // Check blocking in both directions

                const [block] = await tx
                    .select()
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


                // Create direct conversation

                const [newConversation] = await tx
                    .insert(directConversations)
                    .values({

                        userOneId,
                        userTwoId

                    })
                    .onConflictDoNothing({
                        target: [
                            directConversations.userOneId,
                            directConversations.userTwoId
                        ]
                    })
                    .returning({
                        id: directConversations.id
                    });


                // Find conversation if it already exists

                let conversationId = newConversation?.id;

                if (!conversationId) {

                    const [existingConversation] = await tx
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

                    conversationId = existingConversation?.id;

                }

                if (!conversationId) {

                    throw new Error(
                        "Could not create conversation"
                    );

                }


                // Update request status

                await tx
                    .update(messageRequests)
                    .set({

                        status: "accepted",
                        respondedAt: new Date()

                    })
                    .where(eq(messageRequests.id, requestId));


                return {

                    status: 200,
                    message: "Request accepted successfully",
                    data: {
                        conversationId
                    }

                };

            }


            // ================= REJECT OR CANCEL =================

            const newStatus =
                action === "reject"
                    ? "rejected"
                    : "cancelled";


            const [updatedRequest] = await tx
                .update(messageRequests)
                .set({

                    status: newStatus,
                    respondedAt: new Date()

                })
                .where(eq(messageRequests.id, requestId))
                .returning();


            return {

                status: 200,

                message:
                    action === "reject"
                        ? "Request rejected successfully"
                        : "Request cancelled successfully",

                data: updatedRequest

            };

        });


        // ================= RESPONSE =================

        return NextResponse.json(
            {
                success: result.status === 200,
                message: result.message,
                data: result.data
            },
            { status: result.status }
        );


    } catch (error) {

        console.error(
            "UPDATE MESSAGE REQUEST ERROR:",
            error
        );

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );

    }

}