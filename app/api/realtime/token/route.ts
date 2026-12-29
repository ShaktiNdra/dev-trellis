import { NextResponse } from "next/server";
import { connection } from "next/server";
import { auth } from "@/auth";
import { db } from "@/drizzle";
import { users } from "@/drizzle/schema";

import { eq } from "drizzle-orm";

import { generateRealtimeToken }
    from "@/lib/auth/realtime-token";


// ================= RESPONSE HEADERS =================

const headers = {
    "Cache-Control": "private, no-store"
};


// ================= GET REALTIME TOKEN =================

export async function GET() {
    await connection();
    try {

        // ================= AUTHENTICATION =================

        const session = await auth();

        if (!session?.user?.id) {

            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401, headers }
            );

        }


        // ================= VERIFY USER =================

        const [user] = await db
            .select({
                id: users.id
            })
            .from(users)
            .where(eq(users.id, session.user.id))
            .limit(1);

        if (!user) {

            return NextResponse.json(
                { message: "Invalid user account" },
                { status: 401, headers }
            );

        }


        // ================= GENERATE TOKEN =================

        const token = await generateRealtimeToken(user.id);


        // ================= RESPONSE =================

        return NextResponse.json(
            { token },
            { status: 200, headers }
        );


    } catch (error) {

        console.error(
            "[Realtime Token API]",
            error instanceof Error
                ? error.name
                : "Unknown error",
            error instanceof Error
                ? error.message
                : ""
        );

        return NextResponse.json(
            { message: "Failed to generate Realtime token" },
            { status: 500, headers }
        );

    }
}