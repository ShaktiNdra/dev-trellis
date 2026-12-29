"use client";

import {
    useState,
    useEffect,
    useCallback,
    useRef
} from "react";


// ================= TYPES =================

export type ConnectionStatus =
    | "none"
    | "pending_outgoing"
    | "pending_incoming"
    | "connected"
    | "blocked";


interface Connection {
    status: ConnectionStatus;
    conversationId: string | null;
    requestId: string | null;
    blockedByMe: boolean;
}


const initialConnection: Connection = {
    status: "none",
    conversationId: null,
    requestId: null,
    blockedByMe: false
};


// ================= HOOK =================

export function useDeveloperConnection(userId: string) {

    const [connection, setConnection] =
        useState<Connection>(initialConnection);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

    const controllerRef = useRef<AbortController | null>(null);


    // ================= FETCH CONNECTION =================

    const refresh = useCallback(async () => {

        controllerRef.current?.abort();

        const controller = new AbortController();

        controllerRef.current = controller;

        try {

            setLoading(true);
            setError(null);

            const response = await fetch(
                `/api/user/${userId}`,
                {
                    method: "GET",
                    cache: "no-store",
                    signal: controller.signal
                }
            );

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message || "Could not fetch connection"
                );

            }

            if (!controller.signal.aborted) {

                setConnection(data.connection);

            }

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

        }

    }, [userId]);


    // ================= INITIAL FETCH =================

    useEffect(() => {

        setConnection(initialConnection);

        void refresh();

        return () => {

            controllerRef.current?.abort();

        };

    }, [refresh]);


    // ================= RETURN =================

    return {
    status: connection.status,
    conversationId: connection.conversationId,
    requestId: connection.requestId,
    blockedByMe: connection.blockedByMe,
    loading,
    error,
    refresh
};

}