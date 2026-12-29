
"use client";

import { useState } from "react";

import {
    MoreVertical,
    Ban,
    Trash2,
    LoaderCircle
} from "lucide-react";

import type { Developer } from "@/types";


// ================= TYPES =================

type Action = "block" | "clear" | null;


// ================= PROPS =================

interface Props {
    developer: Developer;
    conversationId: string;
    onConnectionChange: () => Promise<void>;
    onChatCleared: () => Promise<void>;
}


// ================= COMPONENT =================

export default function DirectChatHeader({
    developer,
    conversationId,
    onConnectionChange,
    onChatCleared
}: Props) {

    const [menuOpen, setMenuOpen] = useState(false);

    const [action, setAction] = useState<Action>(null);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");


    // ================= OPEN CONFIRMATION =================

    const openConfirmation = (selectedAction: Action) => {

        setError("");

        setMenuOpen(false);

        setAction(selectedAction);

    };


    // ================= BLOCK USER =================

    const handleBlock = async () => {

        if (loading) return;

        try {

            setLoading(true);
            setError("");

            const response = await fetch("/api/blocks", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    blockedId: developer.id
                })

            });

            const data = await response.json()
                .catch(() => null);

            if (!response.ok) {

                throw new Error(
                    data?.message ||
                    "Could not block developer"
                );

            }

            await onConnectionChange();

            setMenuOpen(false);
            setAction(null);

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );

        } finally {

            setLoading(false);

        }

    };


    // ================= CLEAR CHAT =================

    const handleClearChat = async () => {

        if (loading) return;

        try {

            setLoading(true);
            setError("");

            const response = await fetch(
                `/api/conversations/${conversationId}/clear`,
                {
                    method: "POST"
                }
            );

            const data = await response.json()
                .catch(() => null);

            if (!response.ok || !data?.success) {

                throw new Error(
                    data?.message ||
                    "Could not clear chat"
                );

            }

            await onChatCleared();

            setMenuOpen(false);
            setAction(null);

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );

        } finally {

            setLoading(false);

        }

    };


    // ================= CONFIRM ACTION =================

    const handleConfirm = async () => {

        if (action === "block") {

            await handleBlock();

        } else if (action === "clear") {

            await handleClearChat();

        }

    };


    // ================= UI =================

    return (

        <header className="relative flex items-center justify-between border-b border-border bg-background px-5 py-4">

            {/* ================= DEVELOPER ================= */}

            <div className="flex min-w-0 items-center gap-3">

                <div className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-primary-soft font-semibold text-primary">

                    {developer.initials}

                </div>

                <div className="min-w-0">

                    <h2 className="truncate text-sm font-semibold">

                        {developer.name}

                    </h2>

                    <p className="text-xs text-muted">

                        {developer.role}

                    </p>

                </div>

            </div>


            {/* ================= MENU ================= */}

            <div className="relative">

                <button
                    type="button"
                    aria-label="Conversation options"
                    aria-expanded={menuOpen}
                    disabled={loading}
                    onClick={() => setMenuOpen(prev => !prev)}
                    className="rounded-lg p-2 text-muted transition-colors hover:bg-surface-hover hover:text-foreground disabled:opacity-50"
                >

                    <MoreVertical size={20} />

                </button>


                {menuOpen && (

                    <>

                        {/* Close menu on outside click */}

                        <button
                            type="button"
                            aria-label="Close conversation options"
                            onClick={() => setMenuOpen(false)}
                            className="fixed inset-0 z-10 cursor-default"
                        />


                        {/* Dropdown */}

                        <div className="absolute right-0 top-12 z-20 w-48 rounded-xl border border-border bg-surface p-1 shadow-xl">

                            {/* Clear Chat */}

                            <button
                                type="button"
                                onClick={() => openConfirmation("clear")}
                                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-foreground transition-colors hover:bg-surface-hover"
                            >

                                <Trash2 size={16} />

                                Clear chat

                            </button>


                            <div className="my-1 border-t border-border" />


                            {/* Block Developer */}

                            <button
                                type="button"
                                onClick={() => openConfirmation("block")}
                                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-red-400 transition-colors hover:bg-surface-hover"
                            >

                                <Ban size={16} />

                                Block developer

                            </button>

                        </div>

                    </>

                )}

            </div>


            {/* ================= CONFIRMATION MODAL ================= */}

            {action && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="confirmation-title"
                        className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-2xl"
                    >

                        {/* ================= ICON ================= */}

                        <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400">

                            {action === "block" ? (

                                <Ban size={24} />

                            ) : (

                                <Trash2 size={24} />

                            )}

                        </div>


                        {/* ================= TITLE ================= */}

                        <h3
                            id="confirmation-title"
                            className="text-lg font-semibold"
                        >

                            {action === "block"
                                ? `Block ${developer.name}?`
                                : "Clear chat?"
                            }

                        </h3>


                        {/* ================= DESCRIPTION ================= */}

                        <p className="mt-3 text-sm leading-relaxed text-muted">

                            {action === "block" ? (

                                <>
                                    You will no longer be able
                                    to exchange messages with
                                    this developer.
                                </>

                            ) : (

                                <>
                                    This will permanently delete
                                    all messages in this conversation
                                    for both you and {developer.name}.

                                    This action cannot be undone.
                                </>

                            )}

                        </p>


                        {/* ================= ERROR ================= */}

                        {error && (

                            <p
                                role="alert"
                                className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400"
                            >

                                {error}

                            </p>

                        )}


                        {/* ================= ACTIONS ================= */}

                        <div className="mt-6 flex justify-end gap-3">

                            <button
                                type="button"
                                disabled={loading}
                                onClick={() => {
                                    setAction(null);
                                    setError("");
                                }}
                                className="rounded-lg border border-border px-4 py-2 text-sm transition-colors hover:bg-surface-hover disabled:opacity-50"
                            >

                                Cancel

                            </button>


                            <button
                                type="button"
                                disabled={loading}
                                onClick={handleConfirm}
                                className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >

                                {loading && (

                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin"
                                    />

                                )}

                                {loading
                                    ? action === "block"
                                        ? "Blocking..."
                                        : "Clearing..."
                                    : action === "block"
                                        ? "Block"
                                        : "Clear chat"
                                }

                            </button>

                        </div>

                    </div>

                </div>

            )}

        </header>

    );

}
