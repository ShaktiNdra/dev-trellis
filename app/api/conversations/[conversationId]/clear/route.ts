import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/auth";
import { db } from "@/drizzle";

import {
    directConversations,
    directMessages
} from "@/drizzle/schema";

import { eq, and, or, sql } from "drizzle-orm";
import z from "zod";


// ================= TYPES =================

interface Props {
    params: Promise<{
        conversationId: string;
    }>;
}


// ================= CLEAR CHAT =================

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

        const currentUserId = session.user.id;


        // ================= VALIDATE PARAMS =================

        const { conversationId } = await params;

        if (!z.string().uuid().safeParse(conversationId).success) {

            return NextResponse.json(
                { message: "Invalid conversation ID" },
                { status: 400 }
            );

        }


        // ================= TRANSACTION =================

        const cleared = await db.transaction(async (tx) => {

            // ================= CHECK PARTICIPATION =================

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

            if (!conversation) return false;


            // ================= ADVISORY LOCK =================

            const [userOneId, userTwoId] = [
                conversation.userOneId,
                conversation.userTwoId
            ].sort();

            await tx.execute(sql`
                SELECT pg_advisory_xact_lock(
                    hashtextextended(
                        ${`${userOneId}:${userTwoId}`}::text,
                        0
                    )
                )
            `);


            // ================= DELETE MESSAGES =================

            await tx
                .delete(directMessages)
                .where(
                    eq(
                        directMessages.conversationId,
                        conversationId
                    )
                );

            return true;

        });


        if (!cleared) {

            return NextResponse.json(
                { message: "Conversation not found" },
                { status: 404 }
            );

        }


        // ================= RESPONSE =================

        return NextResponse.json({

            success: true,

            message: "Chat cleared successfully"

        });

    } catch (error) {

        console.error("CLEAR CHAT ERROR:", error);

        return NextResponse.json(
            { message: "Could not clear chat" },
            { status: 500 }
        );

    }

}