"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import type { CurrentUser } from "@/types/user";
import ProfileHeader from "./_components/ProfileHeader";
import AppearanceSettings from "./_components/AppearanceSettings";
import AccountSecurity from "./_components/AccountSecurity";

import AppVersion from "../_components/_leftSideBar/AppVersion";
import ProfilePrivacy from "./_components/ProfilePrivacy";


// ================= PROPS =================

interface Props {
    user: CurrentUser;
    collegeName: string | null;
}


// ================= COMPONENT =================

export default function ProfileClient({
    user,
    collegeName,
}: Props) {

    // ================= UI =================

    return (
        <main className="min-h-dvh bg-background text-foreground">

            {/* ================= TOP HEADER ================= */}

            <header className="sticky top-0 z-30 border-b border-border bg-surface">

                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">

                    <Link
                        href="/dashboard"
                        className="flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
                    >
                        <ArrowLeft size={18} />

                        Back to workspace

                    </Link>

                    <span className="text-sm font-semibold">
                        DevTrellis
                    </span>

                </div>

            </header>


            {/* ================= PROFILE WORKSPACE ================= */}

            <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">

                {/* Page Title */}

                <div>

                    <h1 className="text-3xl font-semibold tracking-tight">
                        My Profile
                    </h1>

                    <p className="mt-2 text-sm text-muted">
                        Manage your personal information,
                        preferences and account security.
                    </p>

                </div>


                {/* Profile Header */}

                <ProfileHeader
                    user={user}
                    collegeName={collegeName}
                />

                <ProfilePrivacy
                    visibility={user.visibility === "public" ? "public" : "private"}
                />
                {/* Profile Statistics */}



                <AppearanceSettings />

                <AccountSecurity/>




                {/* ================= FOOTER ================= */}


                <footer className="flex items-center justify-center gap-2 border-t border-border py-6">
                    <span className="text-xs text-muted">
                        DevTrellis
                    </span>

                    <span className="text-muted">·</span>

                    <AppVersion />

                </footer>

            </div>

        </main>
    );
}