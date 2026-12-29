
"use client";

import {
    useState,
    useEffect,
    useCallback,
    useRef
} from "react";

import { getSupabaseClient } from "@/lib/supabase/client";


// ================= TYPES =================

export interface DirectMessage {
    id: string;
    senderId: string | null;
    content: string;
    createdAt: string;
    readAt: string | null;
}


// ================= HOOK =================

export function useDirectMessages(
    conversationId: string
) {

    // ================= STATES =================

    const [messages, setMessages] =
        useState<DirectMessage[]>([]);

    const [loading, setLoading] = useState(true);

    const [sending, setSending] = useState(false);

    const [error, setError] = useState("");

    const [realtimeError, setRealtimeError] = useState("");

    const [connected, setConnected] = useState(false);


    // ================= REFS =================

    const activeRef = useRef(false);

    const sendingRef = useRef(false);

    const generationRef = useRef(0);

    const requestIdRef = useRef(0);

    const controllerRef =
        useRef<AbortController | null>(null);


    // ================= REFRESH MESSAGES =================

    const refreshMessages = useCallback(async (): Promise<void> => {

        if (!conversationId || !activeRef.current) return;


        // ================= CANCEL PREVIOUS REQUEST =================

        controllerRef.current?.abort();

        const controller = new AbortController();

        controllerRef.current = controller;

        const requestId = ++requestIdRef.current;

        const generation = generationRef.current;


        // ================= FETCH MESSAGES =================

        try {

            const response = await fetch(
                `/api/conversations/${conversationId}/messages`,
                {
                    method: "GET",

                    cache: "no-store",

                    signal: controller.signal
                }
            );

            const data = await response.json()
                .catch(() => null);

            if (!response.ok) {

                throw new Error(
                    data?.message ||
                    `Messages API failed (${response.status})`
                );

            }

            if (!data?.success || !Array.isArray(data.messages)) {

                throw new Error(
                    "Invalid messages API response"
                );

            }


            // ================= IGNORE STALE REQUESTS =================

            if (
                !activeRef.current ||
                controller.signal.aborted ||
                requestId !== requestIdRef.current ||
                generation !== generationRef.current
            ) {

                return;

            }


            // ================= REPLACE MESSAGE HISTORY =================

            const latestMessages: DirectMessage[] =
                data.messages;

            setMessages(
                latestMessages.sort(
                    (a, b) =>
                        new Date(a.createdAt).getTime() -
                        new Date(b.createdAt).getTime() ||
                        a.id.localeCompare(b.id)
                )
            );

            setError("");

        } catch (error) {

            if (
                !activeRef.current ||
                controller.signal.aborted ||
                requestId !== requestIdRef.current ||
                generation !== generationRef.current
            ) {

                return;

            }

            setError(
                error instanceof Error
                    ? error.message
                    : "Could not load messages"
            );

        } finally {

            if (
                activeRef.current &&
                !controller.signal.aborted &&
                requestId === requestIdRef.current &&
                generation === generationRef.current
            ) {

                setLoading(false);

            }

        }

    }, [conversationId]);


    // ================= REALTIME SUBSCRIPTION =================

    useEffect(() => {

        if (!conversationId) return;

        let active = true;

        activeRef.current = true;

        generationRef.current += 1;

        sendingRef.current = false;


        // ================= RESET STATES =================

        setMessages([]);

        setLoading(true);

        setSending(false);

        setError("");

        setRealtimeError("");

        setConnected(false);


        // ================= SUPABASE CLIENT =================

        const supabase = getSupabaseClient();

        const channel = supabase.channel(
            `direct-chat:${conversationId}:${crypto.randomUUID()}`
        );


        // ================= CONNECT REALTIME =================

        const subscribe = async () => {

            try {

                await supabase.realtime.setAuth();

                if (!active) return;

                console.log(
                    "[Direct Realtime] Authentication completed"
                );


                // ================= INSERT EVENT =================

                channel.on(
                    "postgres_changes",
                    {
                        event: "INSERT",

                        schema: "public",

                        table: "direct_messages",

                        filter:
                            `conversation_id=eq.${conversationId}`
                    },
                    (payload) => {

                        if (!active) return;

                        console.log(
                            "[Direct Realtime] New message:",
                            payload.new.id
                        );

                        void refreshMessages();

                    }
                );


                // ================= UPDATE EVENT =================

                channel.on(
                    "postgres_changes",
                    {
                        event: "UPDATE",

                        schema: "public",

                        table: "direct_messages",

                        filter:
                            `conversation_id=eq.${conversationId}`
                    },
                    () => {

                        if (!active) return;

                        void refreshMessages();

                    }
                );


                // ================= SUBSCRIPTION STATUS =================

                channel.subscribe((status) => {

                    if (!active) return;

                    console.log(
                        "[Direct Realtime] Status:",
                        status
                    );

                    if (status === "SUBSCRIBED") {

                        setConnected(true);

                        setRealtimeError("");

                        void refreshMessages();

                    } else if (

                        status === "CHANNEL_ERROR" ||
                        status === "TIMED_OUT" ||
                        status === "CLOSED"

                    ) {

                        setConnected(false);

                        setRealtimeError(
                            "Realtime connection unavailable"
                        );

                    }

                });

            } catch (error) {

                if (!active) return;

                console.error(
                    "[Direct Realtime] Error:",
                    error
                );

                setConnected(false);

                setRealtimeError(
                    "Could not connect to realtime messaging"
                );

            }

        };


        // ================= INITIALIZATION =================

        void refreshMessages();

        void subscribe();


        // ================= DELETION SYNCHRONIZATION =================

        const interval = window.setInterval(() => {

            if (
                active &&
                document.visibilityState === "visible" &&
                !sendingRef.current &&
                !controllerRef.current
            ) {

                void refreshMessages();

            }

        }, 5000);


        // ================= WINDOW FOCUS =================

        const handleFocus = () => {

            if (active) {

                void refreshMessages();

            }

        };

        window.addEventListener("focus", handleFocus);


        // ================= CLEANUP =================

        return () => {

            active = false;

            activeRef.current = false;

            generationRef.current += 1;

            requestIdRef.current += 1;

            controllerRef.current?.abort();

            controllerRef.current = null;

            window.clearInterval(interval);

            window.removeEventListener(
                "focus",
                handleFocus
            );

            void supabase.removeChannel(channel);

        };

    }, [conversationId, refreshMessages]);


    // ================= SEND MESSAGE =================

    const sendMessage = useCallback(async (
        content: string
    ): Promise<boolean> => {

        const trimmedContent = content.trim();

        if (
            !conversationId ||
            !trimmedContent ||
            !activeRef.current ||
            sendingRef.current
        ) {

            return false;

        }

        const generation = generationRef.current;

        sendingRef.current = true;

        setSending(true);

        setError("");


        try {

            // ================= POST MESSAGE =================

            const response = await fetch(
                `/api/conversations/${conversationId}/messages`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        content: trimmedContent
                    })
                }
            );

            const data = await response.json()
                .catch(() => null);

            if (!response.ok || !data?.success) {

                throw new Error(
                    data?.message ||
                    "Could not send message"
                );

            }


            // ================= REFRESH DATABASE HISTORY =================

            if (
                activeRef.current &&
                generation === generationRef.current
            ) {

                await refreshMessages();

            }

            return true;

        } catch (error) {

            if (
                activeRef.current &&
                generation === generationRef.current
            ) {

                setError(
                    error instanceof Error
                        ? error.message
                        : "Could not send message"
                );

            }

            return false;

        } finally {

            if (
                activeRef.current &&
                generation === generationRef.current
            ) {

                sendingRef.current = false;

                setSending(false);

            }

        }

    }, [conversationId, refreshMessages]);


    // ================= RETURN =================

    return {

        messages,

        loading,

        sending,

        error,

        connected,

        realtimeError,

        sendMessage,

        refreshMessages

    };

}
