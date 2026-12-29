
import {
    NextRequest,
    NextResponse,
    connection
} from "next/server";

import { auth } from "@/auth";
import { db } from "@/drizzle";

import {
    users,
    userBlocks,
    messageRequests
} from "@/drizzle/schema";

import { eq, and, or, sql, desc } from "drizzle-orm";
import z from "zod";


// ================= VALIDATION =================

const blockSchema = z.object({

    blockedId: z.string().uuid()

});


// ================= BLOCK USER =================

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

        const blockerId = session.user.id.toLowerCase();


        // ================= VALIDATE BODY =================

        const body = await request.json().catch(() => null);

        const parsed = blockSchema.safeParse(body);

        if (!parsed.success) {

            return NextResponse.json(
                { message: "Invalid user ID" },
                { status: 400 }
            );

        }

        const blockedId = parsed.data.blockedId.toLowerCase();


        // ================= PREVENT SELF BLOCK =================

        if (blockerId === blockedId) {

            return NextResponse.json(
                { message: "You cannot block yourself" },
                { status: 400 }
            );

        }


        // ================= SORT USER IDS =================

        const [userOneId, userTwoId] = [
            blockerId,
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
                .select({ id: users.id })
                .from(users)
                .where(eq(users.id, blockerId))
                .limit(1);

            if (!currentUser) {

                return {
                    status: 401,
                    message: "Unauthorized"
                };

            }


            // ================= CHECK TARGET USER =================

            const [targetUser] = await tx
                .select({ id: users.id })
                .from(users)
                .where(eq(users.id, blockedId))
                .limit(1);

            if (!targetUser) {

                return {
                    status: 404,
                    message: "User not found"
                };

            }


            // ================= CREATE BLOCK =================

            await tx
                .insert(userBlocks)
                .values({

                    blockerId,
                    blockedId

                })
                .onConflictDoNothing({
                    target: [
                        userBlocks.blockerId,
                        userBlocks.blockedId
                    ]
                });


            // ================= CANCEL PENDING REQUESTS =================

            await tx
                .update(messageRequests)
                .set({

                    status: "cancelled",
                    respondedAt: new Date()

                })
                .where(
                    and(
                        eq(messageRequests.status, "pending"),
                        or(
                            and(
                                eq(messageRequests.senderId, blockerId),
                                eq(messageRequests.receiverId, blockedId)
                            ),
                            and(
                                eq(messageRequests.senderId, blockedId),
                                eq(messageRequests.receiverId, blockerId)
                            )
                        )
                    )
                );


            return {

                status: 200,
                message: "User blocked successfully"

            };

        });


        return NextResponse.json(
            {
                success: result.status === 200,
                message: result.message
            },
            { status: result.status }
        );


    } catch (error) {

        console.error("BLOCK USER ERROR:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );

    }

}


// ================= GET BLOCKED USERS =================

export async function GET() {

    await connection();

    try {

        const session = await auth();

        if (!session?.user?.id) {

            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );

        }

        const currentUserId = session.user.id;

        const [currentUser] = await db
            .select({ id: users.id })
            .from(users)
            .where(eq(users.id, currentUserId))
            .limit(1);

        if (!currentUser) {

            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );

        }


        // ================= FETCH BLOCKED USERS =================

        const blockedUsers = await db
            .select({

                id: users.id,

                name: users.name,

                image: users.image,

                blockedAt: userBlocks.createdAt

            })
            .from(userBlocks)
            .innerJoin(
                users,
                eq(userBlocks.blockedId, users.id)
            )
            .where(
                eq(userBlocks.blockerId, currentUserId)
            )
            .orderBy(desc(userBlocks.createdAt));


        return NextResponse.json({

            success: true,

            blockedUsers

        }, {
            headers: {
                "Cache-Control": "private, no-store"
            }
        });


    } catch (error) {

        console.error("GET BLOCKED USERS ERROR:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );

    }

}
