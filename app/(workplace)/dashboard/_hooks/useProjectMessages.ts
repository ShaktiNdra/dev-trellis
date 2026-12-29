"use client";

import { useEffect, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import type { ProjectTab } from "@/types";
import type { Message } from "@/types/message";

import { getSupabaseClient } from "@/lib/supabase/client";


// ================= TYPES =================

type MessageHistory = Record<string, Message[]>;
// ================= MERGE MESSAGES =================

function mergeMessages(
    history: MessageHistory,
    projectId: string,
    incoming: Message[]
): MessageHistory {

    const byId = new Map<string, Message>();

    for (const message of history[projectId] ?? []) {
        byId.set(message.id, message);
    }

    for (const message of incoming) {
        byId.set(message.id, message);
    }

    const sorted = Array.from(byId.values()).sort(
        (a, b) =>
            new Date(a.createdAt).getTime() -
            new Date(b.createdAt).getTime()
            || a.id.localeCompare(b.id)
    );

    return {
        ...history,
        [projectId]: sorted
    };
}


// ================= PROJECT MESSAGE HOOK =================

export function useProjectMessages(
    selectedProjectId: string | undefined,
    activeTab: ProjectTab
) {

    // ================= STATE =================

    const [messages, setMessages] =
        useState<MessageHistory>({});

    const [result, setResult] = useState<{
        projectId: string;
        error: string;
    } | null>(null);

    const [realtimeResult, setRealtimeResult] = useState<{
        projectId: string;
        error: string;
    } | null>(null);


    const projectId =
        activeTab === "Chat"
            ? selectedProjectId
            : undefined;


    // ================= MESSAGE LIFECYCLE =================

    useEffect(() => {

        if (!projectId) return;

        const controller = new AbortController();
        const { signal } = controller;

        let supabase: ReturnType<typeof getSupabaseClient> | undefined;
        let channel: RealtimeChannel | undefined;

        let refreshing = false;
        let pendingRefresh = false;


        // ================= FETCH MESSAGES =================

        async function loadMessages(id: string) {

            try {

                const response = await fetch(
                    `/api/project/${id}/messages`,
                    {
                        cache: "no-store",
                        signal
                    }
                );

                if (
                    !response.headers
                        .get("content-type")
                        ?.includes("application/json")
                ) {
                    throw new Error(
                        `Messaging API returned a non-JSON response (${response.status})`
                    );
                }

                const body = await response.json();

                if (!response.ok) {
                    throw new Error(
                        body?.message || "Failed to fetch messages"
                    );
                }

                if (
                    !Array.isArray(body?.data) ||
                    !body.data.every(
                        (item: unknown) => isProjectMessage(item, id)
                    )
                ) {
                    throw new Error("Invalid messages response");
                }

                if (signal.aborted) return;

                setMessages(previous =>
                    mergeMessages(previous, id, body.data)
                );

                setResult({
                    projectId: id,
                    error: ""
                });

            } catch (error) {

                if (signal.aborted) return;

                setResult({
                    projectId: id,
                    error: error instanceof Error
                        ? error.message
                        : "Failed to fetch messages"
                });

            }
        }


        // ================= SYNCHRONIZE MESSAGES =================

        async function refreshMessages(id: string) {

            if (signal.aborted) return;

            // Prevent simultaneous GET requests
            if (refreshing) {

                pendingRefresh = true;

                return;
            }

            refreshing = true;

            try {

                do {

                    pendingRefresh = false;

                    await loadMessages(id);

                } while (
                    pendingRefresh &&
                    !signal.aborted
                );

            } finally {

                refreshing = false;

            }
        }


        // ================= REALTIME CONNECTION =================

        async function connectRealtime(id: string) {

            try {


                supabase = getSupabaseClient();


                // ================= AUTHENTICATION =================

                await supabase.realtime.setAuth();


                if (signal.aborted) return;


                // ================= SUBSCRIBE =================

                channel = supabase

                    .channel(`project:${id}:${crypto.randomUUID()}`)

                    .on(
                        "postgres_changes",
                        {
                            event: "INSERT",
                            schema: "public",
                            table: "messages",
                            filter: `project_id=eq.${id}`
                        },

                        (payload) => {

                            if (signal.aborted) return;
                            void refreshMessages(id);

                        }
                    )

                    .subscribe((status, error) => {

                        if (signal.aborted) return;


                        if (error) {
                            console.error(
                                "[Realtime] Subscription error:",
                                error
                            );
                        }


                        // ================= CONNECTED =================

                        if (status === "SUBSCRIBED") {

                            setRealtimeResult({
                                projectId: id,
                                error: ""
                            });

                            void refreshMessages(id);

                        }


                        // ================= CONNECTION FAILURE =================

                        if (
                            status === "CHANNEL_ERROR" ||
                            status === "TIMED_OUT" ||
                            status === "CLOSED"
                        ) {

                            setRealtimeResult({
                                projectId: id,
                                error: "Realtime connection unavailable"
                            });

                        }

                    });

            } catch (error) {

                if (signal.aborted) return;


                setRealtimeResult({
                    projectId: id,
                    error: "Failed to connect to Realtime"
                });

            }
        }

        // ================= INITIALIZE =================

        void refreshMessages(projectId);

        void connectRealtime(projectId);


        // ================= CLEANUP =================

        return () => {

            controller.abort();

            if (supabase && channel) {

                void supabase.removeChannel(channel)
                    .catch(() => {
                        console.error("Failed to remove Realtime channel");
                    });

            }

        };

    }, [projectId]);


    // ================= HANDLE SENT MESSAGE =================

    function handleSendMessage(message: Message) {

        setMessages(previous =>
            mergeMessages(
                previous,
                message.projectId,
                [message]
            )
        );

    }


    // ================= RETURN =================

    return {

        messages,

        loadingMessages: Boolean(
            projectId &&
            result?.projectId !== projectId
        ),

        messageError:
            projectId && result?.projectId === projectId
                ? result.error
                : "",

        realtimeError:
            projectId && realtimeResult?.projectId === projectId
                ? realtimeResult.error
                : "",

        handleSendMessage

    };
}


// ================= MESSAGE VALIDATION =================

function isProjectMessage(
    value: unknown,
    projectId: string
): boolean {

    if (!value || typeof value !== "object") {
        return false;
    }

    const item = value as Record<string, unknown>;

    return (
        item.projectId === projectId &&
        typeof item.id === "string" &&
        typeof item.content === "string" &&
        typeof item.createdAt === "string" &&
        Number.isFinite(Date.parse(item.createdAt))
    );
}