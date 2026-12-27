
"use client";

import {
    AlertTriangle,
    Trash2,
    X,
    LockKeyhole,
    Loader2
} from "lucide-react";

import { useState } from "react";
import { signOut } from "next-auth/react";

interface Props {
    onClose: () => void;
}

export default function DeleteAccountModal({
    onClose
}: Props) {

    const [password, setPassword] = useState("");
    const [confirmation, setConfirmation] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // ================= DELETE ACCOUNT =================

    async function handleDelete() {

        if (loading || confirmation !== "DELETE" || !password) {
            return;
        }

        setLoading(true);
        setError("");

        try {

            const response = await fetch("/api/user/profile", {
                method: "DELETE",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    password,
                    confirmation
                })
            });

            if (!response.ok) {

                const data = await response.json().catch(() => null);

                throw new Error(
                    data?.error || "Unable to delete account."
                );

            }

            await signOut({
                redirectTo: "/"
            });

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again."
            );

        } finally {

            setLoading(false);

        }
    }


    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget && !loading) {
                    onClose();
                }
            }}
        >

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-title"
                className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-surface shadow-2xl"
            >

                {/* Header */}

                <div className="flex items-center justify-between border-b border-border p-5">

                    <div className="flex items-center gap-3">

                        <div className="flex size-10 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                            <Trash2 size={20} />
                        </div>

                        <div>

                            <h2
                                id="delete-title"
                                className="font-semibold"
                            >
                                Delete account
                            </h2>

                            <p className="text-xs text-muted">
                                Permanently remove your account
                            </p>

                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-muted transition-colors hover:bg-surface-hover hover:text-foreground disabled:opacity-50"
                    >
                        <X size={18} />
                    </button>

                </div>


                {/* Content */}

                <div className="space-y-5 p-5">

                    {/* Warning */}

                    <div className="flex gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">

                        <AlertTriangle
                            size={20}
                            className="mt-0.5 shrink-0 text-red-400"
                        />

                        <div className="space-y-1">

                            <p className="text-sm font-medium text-red-400">
                                This action cannot be undone.
                            </p>

                            <p className="text-xs leading-relaxed text-muted">
                                Your account and personal information
                                will be permanently deleted. Make sure
                                you have resolved any projects you own.
                            </p>

                        </div>

                    </div>


                    {/* Password */}

                    <div className="space-y-2">

                        <label
                            htmlFor="delete-password"
                            className="text-sm font-medium"
                        >
                            Confirm your password
                        </label>

                        <div className="relative">

                            <LockKeyhole
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                            />

                            <input
                                id="delete-password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your current password"
                                autoComplete="current-password"
                                disabled={loading}
                                className="w-full rounded-lg border border-border bg-background py-3 pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-muted focus:border-primary disabled:opacity-50"
                            />

                        </div>

                    </div>


                    {/* Confirmation */}

                    <div className="space-y-2">

                        <label
                            htmlFor="delete-confirmation"
                            className="text-sm font-medium"
                        >
                            Type{" "}
                            <span className="font-semibold text-red-400">
                                DELETE
                            </span>{" "}
                            to confirm
                        </label>

                        <input
                            id="delete-confirmation"
                            type="text"
                            value={confirmation}
                            onChange={(e) => setConfirmation(e.target.value)}
                            placeholder="Type DELETE here"
                            autoComplete="off"
                            spellCheck={false}
                            disabled={loading}
                            className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted focus:border-primary disabled:opacity-50"
                        />

                    </div>


                    {/* Error */}

                    {error && (
                        <p
                            role="alert"
                            className="text-sm text-red-400"
                        >
                            {error}
                        </p>
                    )}

                </div>


                {/* Footer */}

                <div className="flex flex-col-reverse gap-3 border-t border-border p-5 sm:flex-row sm:justify-end">

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium transition-colors hover:bg-surface-hover disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={
                            loading ||
                            !password ||
                            confirmation !== "DELETE"
                        }
                        className="flex items-center justify-center gap-2 rounded-lg bg-red-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                    >

                        {loading ? (
                            <>
                                <Loader2
                                    size={16}
                                    className="animate-spin"
                                />
                                Deleting...
                            </>
                        ) : (
                            <>
                                <Trash2 size={16} />
                                Delete permanently
                            </>
                        )}

                    </button>

                </div>

            </div>

        </div>
    );
}
