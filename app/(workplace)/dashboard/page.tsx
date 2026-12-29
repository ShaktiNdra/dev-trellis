import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import DashboardClient from "./DashboardClient";

import { checkOnboarding } from "@/lib/auth/checkOnbording";

import DashboardSkeleton from "./_components/_skeletons/DashboardSkeleton";

import {
    getCurrentUser,
    getCollegeDevelopers,
    getOutsideDevelopers
} from "@/lib/dal/user";

import { getMyProjects } from "@/lib/dal/project";


export default function DashboardPage() {
    return (
        <Suspense fallback={<DashboardSkeleton/>}>
            <DashboardContent />
        </Suspense>
    );
}


async function DashboardContent() {

    // ================= REQUEST-TIME RENDERING =================

    await connection();


    // ================= AUTHENTICATION =================

    const user = await getCurrentUser();

    if (!user) {
        redirect("/login");
    }


    // ================= ONBOARDING =================

    const onboardingCompleted = await checkOnboarding();

    if (!onboardingCompleted) {
        redirect("/onboarding");
    }


    // ================= DATA FETCHING =================

    const [
        collegeDevelopers,
        myProjects,
        outsideDevelopers
    ] = await Promise.all([
        getCollegeDevelopers(),
        getMyProjects(),
        getOutsideDevelopers()
    ]);


    // ================= DASHBOARD =================

    return (
        <DashboardClient
            user={user}
            collegeDevelopers={collegeDevelopers}
            myProjects={myProjects}
            outsideDevelopers={outsideDevelopers}
        />
    );
}