"use client";

import { useEffect, useState } from "react";
import type { ProjectTab } from "@/types";
import type { Message } from "@/types/message";

type MessageHistory = Record<string, Message[]>;

function mergeMessages(
    history: MessageHistory,
    projectId: string,
    incoming: Message[]
): MessageHistory {
    // A send can finish while the initial GET is still in flight.
    const byId = new Map<string, Message>();
    for (const message of history[projectId] ?? []) {
        byId.set(message.id, message);
    }
    for (const message of incoming) {
        byId.set(message.id, message);
    }

    const sorted = Array.from(byId.values()).sort((a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        || a.id.localeCompare(b.id)
    );

    return { ...history, [projectId]: sorted };
}

export function useProjectMessages(
    selectedProjectId: string | undefined,
    activeTab: ProjectTab
) {
    const [messages, setMessages] = useState<MessageHistory>({});
    const [result, setResult] = useState<{
        projectId: string;
        error: string;
    } | null>(null);

    const projectId = activeTab === "Chat" ? selectedProjectId : undefined;

    useEffect(() => {
        if (!projectId) return;

        const controller = new AbortController();
        const { signal } = controller;

        async function load(id: string) {
            setResult(null);

            try {
                const response = await fetch(
                    `/api/project/${id}/messages`,
                    { cache: "no-store", signal }
                );

                if (!response.headers.get("content-type")?.includes("application/json")) {
                    throw new Error(`Messaging API returned a non-JSON response (${response.status})`);
                }

                const body = await response.json();
                if (!response.ok) {
                    throw new Error(body?.message || "Failed to fetch messages");
                }

                if (!Array.isArray(body?.data) || !body.data.every(
                    (item: unknown) => isProjectMessage(item, id)
                )) {
                    throw new Error("Invalid messages response");
                }

                if (signal.aborted) return;
                setMessages(previous => mergeMessages(previous, id, body.data));
                setResult({ projectId: id, error: "" });
            } catch (error) {
                if (signal.aborted) return;
                setResult({
                    projectId: id,
                    error: error instanceof Error ? error.message : "Failed to fetch messages"
                });
            }
        }

        void load(projectId);
        return () => controller.abort();
    }, [projectId]);

    // MessageInput performs the POST and passes the saved message here.
    function handleSendMessage(message: Message) {
        setMessages(previous => mergeMessages(previous, message.projectId, [message]));
    }

    return {
        messages,
        loadingMessages: Boolean(projectId && result?.projectId !== projectId),
        messageError: projectId && result?.projectId === projectId ? result.error : "",
        handleSendMessage
    };
}

function isProjectMessage(value: unknown, projectId: string): boolean {
    if (!value || typeof value !== "object") return false;
    const item = value as Record<string, unknown>;
    return item.projectId === projectId
        && typeof item.id === "string"
        && typeof item.content === "string"
        && typeof item.createdAt === "string"
        && Number.isFinite(Date.parse(item.createdAt));
}
