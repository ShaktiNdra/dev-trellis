import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/drizzle";
import { colleges } from "@/drizzle/schema";
import OnboardingForm from "./onbordingForm";
import { checkOnboarding } from "@/lib/auth/checkOnbording";

export default function Onboarding() {
    return (
        <Suspense fallback={<p>Loading...</p>}>
            <OnboardingContent />
        </Suspense>
    );
}

async function OnboardingContent() {

    // 1. Authentication
    const session = await auth();

    if (!session?.user?.email) {
        redirect("/login");
    }

    // 2. Check profile completion
    const completeOnboarding = await checkOnboarding();

    if (completeOnboarding) {
        redirect("/dashboard");
    }

    // 3. Fetch colleges
    const collegeData = await db.select().from(colleges);

    // 4. Render onboarding form
    return (
        <OnboardingForm
            email={session.user.email}
            colleges={collegeData}
        />
    );
}