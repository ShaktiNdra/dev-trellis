import { db } from "@/drizzle";
import { users } from "@/drizzle/schema";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { eq } from "drizzle-orm";
import { z } from "zod";

const visibilitySchema = z.object({
    visibility: z.enum(["public", "private"])
});

export async function PATCH(request: NextRequest) {

    try {

        // ================= AUTHENTICATION =================

        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { message: "User unauthenticated" },
                { status: 401 }
            );
        }

        // ================= VALIDATION =================

        const body = await request.json().catch(() => null);

        const result = visibilitySchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                { message: "Invalid visibility" },
                { status: 400 }
            );
        }

        // ================= UPDATE VISIBILITY =================

        const [updatedUser] = await db
            .update(users)
            .set({
                visibility: result.data.visibility
            })
            .where(eq(users.id, session.user.id))
            .returning({
                visibility: users.visibility
            });

        if (!updatedUser) {
            return NextResponse.json(
                { message: "User not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                message: "Privacy updated successfully",
                visibility: updatedUser.visibility
            },
            { status: 200 }
        );

    } catch (error) {

        console.error("UPDATE PRIVACY ERROR:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}