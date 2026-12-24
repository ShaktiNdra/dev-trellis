"use server";

import { auth } from "@/auth";
import { db } from "@/drizzle";
import { users, colleges } from "@/drizzle/schema";
import { eq, and, isNull } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";

const onboardingSchema = z.object({
    password: z.string()
        .min(8, "Minimum 8 characters required")
        .refine(
            value => Buffer.byteLength(value, "utf8") <= 72,
            "Password is too long"
        ),

    collegeId: z.coerce.number()
        .int()
        .positive("Please select a college")
});

export async function completeProfile(formData: FormData) {

    const session = await auth();

    if (!session?.user?.email) {
        return {
            success: false,
            message: "Unauthorized"
        };
    }

    const result = onboardingSchema.safeParse(
        Object.fromEntries(formData)
    );

    if (!result.success) {
        return {
            success: false,
            message: result.error.issues[0].message
        };
    }

    const { password, collegeId } = result.data;

    try {

        const [college] = await db
            .select({ id: colleges.id })
            .from(colleges)
            .where(eq(colleges.id, collegeId))
            .limit(1);

        if (!college) {
            return {
                success: false,
                message: "Invalid college"
            };
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const updatedUser = await db
            .update(users)
            .set({
                passwordHash: hashedPassword,
                collegeId: collegeId
            })
            .where(
                and(
                    eq(users.email, session.user.email),
                    isNull(users.passwordHash)
                )
            )
            .returning({ id: users.id });

        if (updatedUser.length === 0) {
            return {
                success: false,
                message: "Profile already completed or user not found"
            };
        }

        return {
            success: true,
            message: "Profile completed successfully"
        };

    } catch (error) {

        return {
            success: false,
            message: "Failed to complete profile"
        };
    }
}