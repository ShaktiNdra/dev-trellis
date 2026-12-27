import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/dal/user";
import ProfileClient from "./ProfileClient";

import { db } from "@/drizzle";
import { colleges, users } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { connection } from "next/server";


// ================= METADATA =================

export const metadata = {
    title: "My Profile | DevTrellis",
    description: "Manage your DevTrellis account."
};


// ================= PAGE =================

export default function ProfilePage() {

    return (
        <Suspense fallback={<ProfileSkeleton />}>
            <ProfileContent />
        </Suspense>
    );
}



async function ProfileContent() {

     await connection();


    // ================= AUTHENTICATION =================

    const user = await getCurrentUser();

    if (!user) {
        redirect("/login");
    }

    // ================= DATA FETCHING =================


    const [college] = user.collegeId !== null
        ? await db
            .select({
                name: colleges.name
            })
            .from(colleges)
            .where(eq(colleges.id, user.collegeId))
            .limit(1)
        : [];

    const collegeName = college?.name ?? null;


    // ================= PROFILE =================

    return (
        <ProfileClient
            user={user}
            collegeName={collegeName}
        />
    );
}


// ================= LOADING SKELETON =================

function ProfileSkeleton() {

    return (
        <main className="min-h-dvh bg-background">

            <div className="h-16 animate-pulse border-b border-border bg-surface" />

            <div className="mx-auto max-w-6xl animate-pulse space-y-6 px-4 py-8 sm:px-6">

                <div className="h-9 w-40 rounded-lg bg-surface" />

                <div className="h-5 w-64 rounded-lg bg-surface" />

                <div className="h-72 rounded-2xl border border-border bg-surface" />

                

                {/* <div className="grid grid-cols-1 gap-6 lg:grid-cols-5"> */}

                    <div className="h-50 rounded-xl border border-border bg-surface lg:col-span-3" />

                    <div className="h-64 rounded-xl border border-border bg-surface lg:col-span-2" />

                {/* </div> */}

            </div>

        </main>
    );
}