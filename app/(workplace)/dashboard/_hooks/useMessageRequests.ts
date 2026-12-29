
"use client";

import {
    useState,
    useEffect,
    useCallback,
    useRef
} from "react";

import { getSupabaseClient } from "@/lib/supabase/client";


// ================= TYPES =================

export interface IncomingRequest {
    requestId: string;
    senderId: string;
    name: string | null;
    image: string | null;
    createdAt: string;
}


// ================= HOOK =================

export function useMessageRequests(currentUserId: string) {

    const [requests, setRequests] =
        useState<IncomingRequest[]>([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [connected, setConnected] = useState(false);

    const controllerRef =
        useRef<AbortController | null>(null);


    // ================= FETCH REQUESTS =================

    const refresh = useCallback(async () => {

        if (!currentUserId) return;

        controllerRef.current?.abort();

        const controller = new AbortController();

        controllerRef.current = controller;

        try {

            const response = await fetch(
                "/api/message-requests",
                {
                    method: "GET",
                    cache: "no-store",
                    signal: controller.signal
                }
            );

            const data = await response.json()
                .catch(() => null);

            if (
                !response.ok ||
                !data?.success ||
                !Array.isArray(data.requests)
            ) {

                throw new Error(
                    data?.message ||
                    "Could not fetch message requests"
                );

            }

            if (controller.signal.aborted) return;

            setRequests(data.requests);

            setError("");

        } catch (error) {

            if (controller.signal.aborted) return;

            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );

        } finally {

            if (!controller.signal.aborted) {

                setLoading(false);

            }

            if (controllerRef.current === controller) {

                controllerRef.current = null;

            }

        }

    }, [currentUserId]);


    // ================= REALTIME =================

    useEffect(() => {

        if (!currentUserId) return;

        let active = true;

        setRequests([]);
        setLoading(true);
        setConnected(false);
        setError("");

        const supabase = getSupabaseClient();

        const channel = supabase.channel(
            `message-requests:${currentUserId}:${crypto.randomUUID()}`
        );


        // ================= SUBSCRIBE =================

        const subscribe = async () => {

            try {

                await supabase.realtime.setAuth();

                if (!active) return;

                channel

                    // ================= NEW REQUEST =================

                    .on(
                        "postgres_changes",
                        {
                            event: "INSERT",
                            schema: "public",
                            table: "message_requests",
                            filter:
                                `receiver_id=eq.${currentUserId}`
                        },
                        () => {

                            if (active) {

                                void refresh();

                            }

                        }
                    )

                    // ================= UPDATED REQUEST =================

                    .on(
                        "postgres_changes",
                        {
                            event: "UPDATE",
                            schema: "public",
                            table: "message_requests",
                            filter:
                                `receiver_id=eq.${currentUserId}`
                        },
                        () => {

                            if (active) {

                                void refresh();

                            }

                        }
                    )

                    // ================= STATUS =================

                    .subscribe(status => {

                        if (!active) return;

                        setConnected(
                            status === "SUBSCRIBED"
                        );

                        if (status === "SUBSCRIBED") {

                            void refresh();

                        }

                    });

            } catch (error) {

                if (!active) return;

                console.error(
                    "MESSAGE REQUEST REALTIME ERROR:",
                    error
                );

                setConnected(false);

            }

        };


        // ================= INITIALIZATION =================

        void refresh();

        void subscribe();


        // ================= WINDOW FOCUS =================

        const handleFocus = () => {

            if (active) {

                void refresh();

            }

        };

        window.addEventListener("focus", handleFocus);


        // ================= CLEANUP =================

        return () => {

            active = false;

            controllerRef.current?.abort();

            window.removeEventListener(
                "focus",
                handleFocus
            );

            void supabase.removeChannel(channel);

        };

    }, [currentUserId, refresh]);


    // ================= RETURN =================

    return {

        requests,

        count: requests.length,

        loading,

        error,

        connected,

        refresh

    };

}
