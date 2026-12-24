"use client";

import { useState, useRef, type FormEvent } from "react";

import {
    Smile,
    Paperclip,
    Send,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import type { Message } from "@/types/message";


interface Props {
    projectId: string;
    onSend: (message: Message) => void;
}


export default function MessageInput({
    projectId,
    onSend
}: Props) {

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const sendingRef = useRef(false);


    // ================= SEND MESSAGE =================

    async function handleSubmit(
        e: FormEvent<HTMLFormElement>
    ) {

        e.preventDefault();

        const content = message.trim();

        if (!content || sendingRef.current) return;

        sendingRef.current = true;

        setLoading(true);
        setError("");

        try {

            const response = await fetch(
                `/api/project/${projectId}/messages`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        content
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Failed to send message"
                );
            }


            // Update parent message state

            onSend(result.data);


            // Clear input after successful response

            setMessage("");

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );

        } finally {

            sendingRef.current = false;
            setLoading(false);

        }
    }


    return (
        <footer className="shrink-0 border-t border-border bg-surface p-4">


            {/* ================= ERROR ================= */}

            {error && (

                <div className="mb-3 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400">

                    <AlertCircle
                        size={15}
                        className="shrink-0"
                    />

                    {error}

                </div>

            )}


            {/* ================= MESSAGE FORM ================= */}

            <form
                onSubmit={handleSubmit}
                className="flex items-center gap-3"
            >

                {/* Emoji */}

                <button
                    type="button"
                    aria-label="Emoji"
                    title="Emoji picker coming soon"
                    disabled
                    className="hidden cursor-not-allowed text-muted opacity-50 sm:block"
                >
                    <Smile size={22} />
                </button>


                {/* Attachment */}

                <button
                    type="button"
                    aria-label="Attach file"
                    title="Attachments coming soon"
                    disabled
                    className="cursor-not-allowed text-muted opacity-50"
                >
                    <Paperclip size={21} />
                </button>


                {/* Message Input */}

                <input
                    type="text"
                    value={message}
                    disabled={loading}
                    maxLength={5000}

                    onChange={(e) => {
                        setMessage(e.target.value);
                        setError("");
                    }}

                    placeholder={
                        loading
                            ? "Sending message..."
                            : "Type a message..."
                    }

                    className="min-w-0 flex-1 rounded-lg border border-border bg-surface-hover px-4 py-3 text-sm outline-none placeholder:text-muted focus:border-primary disabled:opacity-60"
                />


                {/* Send Button */}

                <button
                    type="submit"
                    aria-label="Send message"
                    disabled={!message.trim() || loading}

                    className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
                >

                    {loading ? (

                        <LoaderCircle
                            size={19}
                            className="animate-spin"
                        />

                    ) : (

                        <Send size={19} />

                    )}

                </button>

            </form>

        </footer>
    );
}