
import { db } from "@/drizzle";
import { NextRequest, NextResponse } from "next/server";
import { users, projects } from "@/drizzle/schema";
import z from "zod";
import { auth } from "@/auth";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";


// ================= PROFILE VALIDATION =================

const profileSchema = z.object({

    name: z.string()
        .trim()
        .min(3, "Minimum 3 characters required")
        .max(50, "Maximum 50 characters allowed"),

    role: z.string()
        .trim()
        .min(4, "Minimum 4 characters required")
        .max(50, "Maximum 50 characters allowed"),

    linkedinUrl: z.url({
        protocol: /^https$/,
        hostname: /^(www\.)?linkedin\.com$/,
        error: "Invalid LinkedIn URL"
    }).or(z.literal(""))

});


// ================= DELETE ACCOUNT VALIDATION =================

const deleteAccountSchema = z.object({

    password: z.string().min(1, "Password is required"),

    confirmation: z.literal("DELETE")

});


// ================= UPDATE PROFILE =================

export async function PATCH(request: NextRequest) {

    try {

        // Authentication

        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { message: "User unauthenticated" },
                { status: 401 }
            );
        }


        // Request body

        const body = await request.json().catch(() => null);


        // Validation

        const profileInformation = profileSchema.safeParse(body);

        if (!profileInformation.success) {
            return NextResponse.json(
                {
                    message: profileInformation.error.issues[0]?.message
                        ?? "Invalid Profile Information"
                },
                { status: 400 }
            );
        }


        // Database update

        await db
            .update(users)
            .set({
                name: profileInformation.data.name,
                role: profileInformation.data.role,
                linkedinUrl: profileInformation.data.linkedinUrl || null
            })
            .where(eq(users.id, session.user.id));


        // Success response

        return NextResponse.json(
            { message: "Profile updated successfully" },
            { status: 200 }
        );

    } catch (error) {

        console.error("PROFILE UPDATE ERROR:", error);

        return NextResponse.json(
            { message: "Internal Server Error!" },
            { status: 500 }
        );

    }
}


// ================= DELETE ACCOUNT =================

export async function DELETE(request: NextRequest) {

    try {

        // 1. Authentication

        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "User unauthenticated" },
                { status: 401 }
            );
        }

        const userId = session.user.id;


        // 2. Request body

        const body = await request.json().catch(() => null);


        // 3. Validation

        const result = deleteAccountSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                {
                    error: result.error.issues[0]?.message
                        ?? "Invalid request"
                },
                { status: 400 }
            );
        }


        // 4. Get current user

        const [currentUser] = await db
            .select({
                passwordHash: users.passwordHash
            })
            .from(users)
            .where(eq(users.id, userId))
            .limit(1);

        if (!currentUser) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }


        // 5. Verify password

        if (!currentUser.passwordHash) {
            return NextResponse.json(
                { error: "Password verification unavailable" },
                { status: 403 }
            );
        }

        const isPasswordValid = await bcrypt.compare(
            result.data.password,
            currentUser.passwordHash
        );


        if (!isPasswordValid) {
            return NextResponse.json(
                { error: "Incorrect password" },
                { status: 403 }
            );
        }


        // 6. Database transaction

        await db.transaction(async (tx) => {

            // Delete all projects owned by the user

            await tx
                .delete(projects)
                .where(eq(projects.createdBy, userId));


            // Delete user account

            const [deletedUser] = await tx
                .delete(users)
                .where(eq(users.id, userId))
                .returning({ id: users.id });

            if (!deletedUser) {
                throw new Error("User deletion failed");
            }

        });


        // 7. Success response

        return NextResponse.json(
            {
                message: "Account and owned projects deleted successfully"
            },
            { status: 200 }
        );

    } catch (error) {

        console.error("DELETE ACCOUNT ERROR:", error);

        return NextResponse.json(
            { error: "Unable to delete account" },
            { status: 500 }
        );

    }
}
