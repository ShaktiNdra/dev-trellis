
"use client";

import {
    ShieldCheck,
    ChevronRight,
    LogOut,
    Trash2
} from "lucide-react";

import { signOut } from "next-auth/react";
import { useState } from "react";

import DeleteAccountModal from "./DeleteAccountModal";

export default function AccountSecurity() {

    const [showDeleteAccount, setShowDeleteAccount] = useState(false);

    return (
        <>
            <section className="rounded-xl border border-border bg-surface">

                {/* Header */}

                <div className="flex items-center gap-3 border-b border-border p-5">

                    <div className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                        <ShieldCheck size={20} />
                    </div>

                    <div>

                        <h2 className="text-lg font-semibold">
                            Account security
                        </h2>

                        <p className="text-sm text-muted">
                            Manage your credentials and account access.
                        </p>

                    </div>

                </div>

                <div className="divide-y divide-border">

                    {/* Logout */}

                    <button
                        type="button"
                        onClick={() => signOut({ redirectTo: "/login" })}
                        className="flex w-full items-center gap-4 p-5 text-left transition-colors hover:bg-red-500/5"
                    >

                        <LogOut
                            size={20}
                            className="shrink-0 text-red-400"
                        />

                        <div className="flex-1">

                            <p className="text-sm font-medium text-red-400">
                                Sign out
                            </p>

                            <p className="mt-1 text-xs text-muted">
                                End your current session.
                            </p>

                        </div>

                        <ChevronRight
                            size={18}
                            className="text-muted"
                        />

                    </button>


                    {/* Delete Account */}

                    <button
                        type="button"
                        onClick={() => setShowDeleteAccount(true)}
                        className="flex w-full items-center gap-4 rounded-b-xl p-5 text-left transition-colors hover:bg-red-500/5"
                    >

                        <Trash2
                            size={20}
                            className="shrink-0 text-red-400"
                        />

                        <div className="flex-1">

                            <p className="text-sm font-medium text-red-400">
                                Delete account
                            </p>

                            <p className="mt-1 text-xs text-muted">
                                Permanently delete your account and personal data.
                            </p>

                        </div>

                        <ChevronRight
                            size={18}
                            className="text-muted"
                        />

                    </button>

                </div>

            </section>


            {/* Delete Account Modal */}

            {showDeleteAccount && (
                <DeleteAccountModal
                    onClose={() => setShowDeleteAccount(false)}
                />
            )}
        </>
    );
}
