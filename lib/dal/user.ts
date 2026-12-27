import "server-only";

import { auth } from "@/auth";
import { db } from "@/drizzle";
import { eq, and, ne } from "drizzle-orm";
import { users } from "@/drizzle/schema";
import { cache } from "react";

export const getCurrentUser = cache(async () => {

    const session = await auth();

    if (!session?.user?.id) {
        return null;
    }

    const [user] = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
            image: users.image,
            collegeId: users.collegeId,
            role : users.role,
            linkedinUrl : users.linkedinUrl,
            visibility : users.visibility
        })
        .from(users)
        .where(eq(users.id, session.user.id))
        .limit(1);

    return user ?? null;
});


export async function getCollegeDevelopers() {

    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.collegeId === null) {
        return [];
    }

    const allCollegeDevelopers = await db
        .select({
            id: users.id,
            name: users.name,
            image: users.image,
            role : users.role,
        })
        .from(users)
        .where(
            and(
                eq(users.collegeId, currentUser.collegeId),
                ne(users.id, currentUser.id)
            )
        );

    return allCollegeDevelopers;
}



// outsideCollege
export async function getOutsideDevelopers() {

    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.collegeId === null) {
        return [];
    }

    const allOutsideDevelopers = await db
        .select({
            id: users.id,
            name: users.name,
            image: users.image,
            role: users.role,
        })
        .from(users)
        .where(
            and(
                ne(users.collegeId, currentUser.collegeId),
                ne(users.id, currentUser.id)
            )
        );

    return allOutsideDevelopers;
}