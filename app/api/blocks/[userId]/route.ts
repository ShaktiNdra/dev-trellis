
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/auth";
import { db } from "@/drizzle";

import {
    users,
    userBlocks
} from "@/drizzle/schema";

import { eq, and, sql } from "drizzle-orm";
import z from "zod";


// ================= TYPES =================

interface Props {
    params: Promise<{
        userId: string;
    }>;
}


// ================= VALIDATION =================

const userIdSchema = z.string().uuid();


// ================= UNBLOCK USER =================

export async function DELETE(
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

        const { userId } = await params;

        const parsed = userIdSchema.safeParse(userId);

        if (!parsed.success) {

            return NextResponse.json(
                { message: "Invalid user ID" },
                { status: 400 }
            );

        }

        const blockedId = parsed.data.toLowerCase();


        // ================= PREVENT SELF OPERATION =================

        if (currentUserId === blockedId) {

            return NextResponse.json(
                { message: "Invalid operation" },
                { status: 400 }
            );

        }


        // ================= SORT USER IDS =================

        const [userOneId, userTwoId] = [
            currentUserId,
            blockedId
        ].sort();


        // ================= TRANSACTION =================

        const result = await db.transaction(async (tx) => {

            // ================= ADVISORY LOCK =================

            await tx.execute(sql`
                SELECT pg_advisory_xact_lock(
                    hashtextextended(
                        ${`${userOneId}:${userTwoId}`}::text,
                        0
                    )
                )
            `);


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
                    message: "Unauthorized",
                    unblocked: false
                };

            }


            // ================= DELETE OWN BLOCK =================

            const [deletedBlock] = await tx
                .delete(userBlocks)
                .where(
                    and(
                        eq(userBlocks.blockerId, currentUserId),
                        eq(userBlocks.blockedId, blockedId)
                    )
                )
                .returning({
                    blockedId: userBlocks.blockedId
                });


            // ================= NO EXISTING BLOCK =================

            if (!deletedBlock) {

                return {
                    status: 200,
                    message: "No active block created by you",
                    unblocked: false
                };

            }


            // ================= SUCCESS =================

            return {
                status: 200,
                message: "User unblocked successfully",
                unblocked: true
            };

        });


        // ================= RESPONSE =================

        return NextResponse.json(
            {
                success: result.status === 200,
                message: result.message,
                unblocked: result.unblocked
            },
            {
                status: result.status,
                headers: {
                    "Cache-Control": "private, no-store"
                }
            }
        );


    } catch (error) {

        console.error("UNBLOCK USER ERROR:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );

    }

}
