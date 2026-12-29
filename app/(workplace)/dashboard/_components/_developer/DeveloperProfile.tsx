
"use client";

import { useState } from "react";

import {
    MessageSquare,
    Clock,
    Check,
    X,
    Ban,
    LoaderCircle,
    ShieldCheck
} from "lucide-react";

import type { Developer } from "@/types";


// ================= TYPES =================

export type ConnectionStatus =
    | "none"
    | "pending_outgoing"
    | "pending_incoming"
    | "connected"
    | "blocked";


interface Props {
    developer: Developer;
    status: ConnectionStatus;
    requestId: string | null;
    blockedByMe: boolean;
    onConnectionChange: () => Promise<void>;
}


// ================= COMPONENT =================

export default function DeveloperProfile({
    developer,
    status,
    requestId,
    blockedByMe,
    onConnectionChange
}: Props) {

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const [confirmBlock, setConfirmBlock] = useState(false);


    // ================= API HELPER =================

    const performAction = async (
        url: string,
        method: "POST" | "PATCH" | "DELETE",
        body?: object
    ) => {

        if (loading) return;

        try {

            setLoading(true);
            setError("");

            const response = await fetch(url, {

                method,

                ...(body !== undefined && {

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(body)

                })

            });

            const data = await response.json().catch(() => null);

            if (!response.ok) {

                throw new Error(
                    data?.message || "Operation failed"
                );

            }

            setConfirmBlock(false);

            await onConnectionChange();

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


    // ================= SEND REQUEST =================

    const sendRequest = () => {

        return performAction(
            "/api/message-requests",
            "POST",
            {
                receiverId: developer.id
            }
        );

    };


    // ================= UPDATE REQUEST =================

    const updateRequest = (
        action: "accept" | "reject" | "cancel"
    ) => {

        if (!requestId) return;

        return performAction(
            `/api/message-requests/${requestId}`,
            "PATCH",
            { action }
        );

    };


    // ================= BLOCK USER =================

    const blockUser = () => {

        return performAction(
            "/api/blocks",
            "POST",
            {
                blockedId: developer.id
            }
        );

    };


    // ================= UNBLOCK USER =================

    const unblockUser = () => {

        return performAction(
            `/api/blocks/${developer.id}`,
            "DELETE"
        );

    };

    // ================= UNBLOCK DEVELOPER =================

    const handleUnblock = async () => {

        if (loading) return;

        try {

            setLoading(true);
            setError("");

            const response = await fetch(
                `/api/blocks/${developer.id}`,
                {
                    method: "DELETE"
                }
            );

            const data = await response.json()
                .catch(() => null);

            if (!response.ok) {

                throw new Error(
                    data?.message ||
                    "Could not unblock developer"
                );

            }

            await onConnectionChange();

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Could not unblock developer"
            );

        } finally {

            setLoading(false);

        }

    };


    // ================= UI =================

    return (
        <div className="relative flex flex-1 flex-col items-center justify-center p-8 text-center">

            {/* ================= AVATAR ================= */}

            <div className="mb-6 flex size-24 items-center justify-center rounded-full border border-primary/20 bg-primary-soft text-3xl font-semibold text-primary">

                {developer.initials}

            </div>


            {/* ================= USER DETAILS ================= */}

            <h2 className="text-2xl font-semibold">

                {developer.name}

            </h2>

            <p className="mt-2 text-sm text-muted">

                {developer.role}

            </p>

            {status !== "blocked" && (

                <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">

                    Connect with fellow developers, exchange ideas
                    and collaborate on new projects.

                </p>

            )}


            {/* ================= NO CONNECTION ================= */}

            {status === "none" && (

                <>

                    <button
                        disabled={loading}
                        onClick={sendRequest}
                        className="mt-6 flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-50"
                    >

                        {loading
                            ? <LoaderCircle size={17} className="animate-spin" />
                            : <MessageSquare size={17} />
                        }

                        Send message request

                    </button>

                    <p className="mt-3 text-xs text-muted">

                        Messaging begins when the request is accepted.

                    </p>

                </>

            )}


            {/* ================= OUTGOING REQUEST ================= */}

            {status === "pending_outgoing" && (

                <>

                    <div className="mt-6 flex items-center gap-2 rounded-lg border border-border bg-surface px-6 py-3 text-sm text-muted">

                        <Clock size={17} />

                        Request sent

                    </div>

                    <button
                        disabled={loading || !requestId}
                        onClick={() => updateRequest("cancel")}
                        className="mt-3 text-sm text-muted hover:text-foreground disabled:opacity-50"
                    >

                        Cancel request

                    </button>

                </>

            )}


            {/* ================= INCOMING REQUEST ================= */}

            {status === "pending_incoming" && (

                <>

                    <p className="mt-6 text-sm text-muted">

                        This developer wants to connect with you.

                    </p>

                    <div className="mt-4 flex items-center gap-3">

                        <button
                            disabled={loading || !requestId}
                            onClick={() => updateRequest("accept")}
                            className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-50"
                        >

                            <Check size={17} />

                            Accept

                        </button>

                        <button
                            disabled={loading || !requestId}
                            onClick={() => updateRequest("reject")}
                            className="flex items-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm hover:bg-surface-hover disabled:opacity-50"
                        >

                            <X size={17} />

                            Reject

                        </button>

                    </div>

                </>

            )}


            {/* ================= BLOCKED ================= */}
            <br />
            {status === "blocked" && (

                <div className="mt-6 flex flex-col items-center gap-3">

                    <div className="flex size-12 items-center justify-center rounded-full border border-border bg-surface">

                        <Ban
                            size={22}
                            className="text-muted"
                        />

                    </div>

                    <h3 className="text-sm font-semibold">

                        {blockedByMe
                            ? "Developer blocked"
                            : "Communication unavailable"
                        }

                    </h3>

                    <p className="max-w-xs text-sm leading-relaxed text-muted">

                        {blockedByMe
                            ? "You have blocked this developer. New messages and connection requests are disabled."
                            : "You cannot exchange messages or connection requests with this developer at the moment."
                        }

                    </p>

                </div>

            )}


            {/* ================= BLOCK / UNBLOCK ================= */}

            {blockedByMe ? (

                <button
                    type="button"
                    disabled={loading}
                    onClick={handleUnblock}
                    className="flex items-center justify-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm text-foreground transition-colors hover:bg-surface-hover disabled:opacity-50"
                >

                    <ShieldCheck size={16} />

                    Unblock developer

                </button>

            ) : (

                <button
                    type="button"
                    disabled={loading}
                    onClick={() => setConfirmBlock(true)}
                    className="flex items-center justify-center gap-2 text-sm text-muted transition-colors hover:text-red-400 disabled:opacity-50"
                >

                    <Ban size={16} />

                    Block developer

                </button>

            )}


            {/* ================= BLOCK CONFIRMATION ================= */}

            {confirmBlock && !blockedByMe && (

                <div className="mt-6 w-full max-w-sm rounded-xl border border-border bg-surface p-5">

                    <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-full bg-red-500/10">

                        <Ban
                            size={20}
                            className="text-red-400"
                        />

                    </div>

                    <h3 className="text-sm font-semibold">

                        Block {developer.name}?

                    </h3>

                    <p className="mt-2 text-xs leading-relaxed text-muted">

                        New messages and requests will be disabled
                        in both directions. Existing conversation
                        history will be preserved.

                    </p>

                    <div className="mt-5 flex justify-center gap-3">

                        <button
                            disabled={loading}
                            onClick={() => setConfirmBlock(false)}
                            className="rounded-lg border border-border px-4 py-2 text-xs hover:bg-surface-hover disabled:opacity-50"
                        >

                            Cancel

                        </button>

                        <button
                            disabled={loading}
                            onClick={blockUser}
                            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs text-white hover:bg-red-700 disabled:opacity-50"
                        >

                            {loading && (

                                <LoaderCircle
                                    size={14}
                                    className="animate-spin"
                                />

                            )}

                            {loading ? "Blocking..." : "Block"}

                        </button>

                    </div>

                </div>

            )}


            {/* ================= ERROR ================= */}

            {error && (

                <p
                    role="alert"
                    className="mt-4 text-xs text-red-400"
                >

                    {error}

                </p>

            )}

        </div>
    );

}
