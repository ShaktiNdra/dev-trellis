import "server-only";

import { auth } from "@/auth";
import { db } from "@/drizzle";
import { users } from "@/drizzle/schema";
import { eq, isNotNull } from "drizzle-orm";
import { redirect } from "next/navigation";

export async function checkOnboarding() {

    const session = await auth();

    if (!session?.user?.id) {
        redirect("/login");
    }

    const [user] = await db
        .select({
            collegeId: users.collegeId,
            hasPassword: isNotNull(users.passwordHash),
        })
        .from(users)
        .where(eq(users.id, session.user.id))
        .limit(1);

    if (!user) {
        redirect("/login");
    }

    return Boolean(user.hasPassword && user.collegeId);
}