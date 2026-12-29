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


// ================= VALIDATION =================

const requestSchema = z.object({

    receiverId: z.string().uuid()

});


// ================= SEND REQUEST =================

export async function POST(request: NextRequest) {

    try {

        // ================= AUTHENTICATION =================

        const session = await auth();

        if (!session?.user?.id) {

            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );

        }

        const senderId = session.user.id.toLowerCase();


        // ================= VALIDATE BODY =================

        const body = await request.json().catch(() => null);

        const parsed = requestSchema.safeParse(body);

        if (!parsed.success) {

            return NextResponse.json(
                { message: "Invalid receiver ID" },
                { status: 400 }
            );

        }

        const receiverId = parsed.data.receiverId.toLowerCase();


        // ================= PREVENT SELF REQUEST =================

        if (senderId === receiverId) {

            return NextResponse.json(
                { message: "You cannot send a request to yourself" },
                { status: 400 }
            );

        }


        // ================= SORT USER IDS =================

        const [userOneId, userTwoId] = [
            senderId,
            receiverId
        ].sort();


        // ================= TRANSACTION =================

        const result = await db.transaction(async (tx) => {

            // Serialize communication operations for this pair

            await tx.execute(sql`
                SELECT pg_advisory_xact_lock(
                    hashtextextended(
                        ${`${userOneId}:${userTwoId}`}::text,
                        0
                    )
                )
            `);


            // ================= CHECK USERS =================

            const [sender] = await tx
                .select({ id: users.id })
                .from(users)
                .where(eq(users.id, senderId))
                .limit(1);

            if (!sender) {

                return {
                    status: 401,
                    message: "Unauthorized"
                };

            }

            const [receiver] = await tx
                .select({ id: users.id })
                .from(users)
                .where(eq(users.id, receiverId))
                .limit(1);

            if (!receiver) {

                return {
                    status: 404,
                    message: "User not found"
                };

            }


            // ================= CHECK BLOCKS =================

            const [block] = await tx
                .select()
                .from(userBlocks)
                .where(
                    or(
                        and(
                            eq(userBlocks.blockerId, senderId),
                            eq(userBlocks.blockedId, receiverId)
                        ),
                        and(
                            eq(userBlocks.blockerId, receiverId),
                            eq(userBlocks.blockedId, senderId)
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


            // ================= CHECK CONNECTION =================

            const [conversation] = await tx
                .select({ id: directConversations.id })
                .from(directConversations)
                .where(
                    and(
                        eq(directConversations.userOneId, userOneId),
                        eq(directConversations.userTwoId, userTwoId)
                    )
                )
                .limit(1);

            if (conversation) {

                return {
                    status: 409,
                    message: "Conversation already exists"
                };

            }


            // ================= CHECK PENDING REQUEST =================

            const [existingRequest] = await tx
                .select()
                .from(messageRequests)
                .where(
                    and(
                        eq(messageRequests.status, "pending"),
                        or(
                            and(
                                eq(messageRequests.senderId, senderId),
                                eq(messageRequests.receiverId, receiverId)
                            ),
                            and(
                                eq(messageRequests.senderId, receiverId),
                                eq(messageRequests.receiverId, senderId)
                            )
                        )
                    )
                )
                .limit(1);

            if (existingRequest) {

                return {
                    status: 409,
                    message: "A pending request already exists"
                };

            }


            // ================= CREATE REQUEST =================

            const [newRequest] = await tx
                .insert(messageRequests)
                .values({

                    senderId,
                    receiverId,
                    status: "pending"

                })
                .onConflictDoNothing()
                .returning();

            if (!newRequest) {

                return {
                    status: 409,
                    message: "A conflicting request already exists"
                };

            }

            return {

                status: 201,
                message: "Request sent successfully",
                data: newRequest

            };

        });


        return NextResponse.json(
            {
                success: result.status === 201,
                message: result.message,
                data: result.data
            },
            { status: result.status }
        );


    } catch (error) {

        console.error("SEND REQUEST ERROR:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );

    }

}