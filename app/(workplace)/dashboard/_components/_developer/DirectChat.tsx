
"use client";

import {
    useEffect,
    useRef,
    useState
} from "react";

import type { FormEvent } from "react";

import {
    Send,
    Check,
    CheckCheck,
    LoaderCircle,
    MessageSquare,
    WifiOff
} from "lucide-react";

import type { Developer } from "@/types";

import DirectChatHeader from "./DirectChatHeader";

import { useDirectMessages } from "../../_hooks/useDirectMessages";


// ================= PROPS =================

interface Props {
    developer: Developer;
    conversationId: string;
    currentUserId: string;
    onConnectionChange: () => Promise<void>;
}


// ================= COMPONENT =================

export default function DirectChat({
    developer,
    conversationId,
    currentUserId,
    onConnectionChange
}: Props) {

    // ================= LOCAL STATE =================

    const [content, setContent] = useState("");

    const bottomRef = useRef<HTMLDivElement>(null);


    // ================= MESSAGING HOOK =================

    const {
        messages,
        loading,
        sending,
        error,
        connected,
        realtimeError,
        sendMessage,
        refreshMessages
    } = useDirectMessages(conversationId);


    // ================= AUTO SCROLL =================

    useEffect(() => {

        bottomRef.current?.scrollIntoView({
            behavior: "smooth"
        });

    }, [messages]);


    // ================= SEND MESSAGE =================

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        const message = content.trim();

        if (!message || sending || loading) return;

        const success = await sendMessage(message);

        if (success) {

            setContent("");

        }

    };


    // ================= CLEAR CHAT =================

    const handleChatCleared = async () => {

        await refreshMessages();

    };


    // ================= FORMAT TIME =================

    const formatTime = (date: string) => {

        return new Date(date).toLocaleTimeString([], {

            hour: "2-digit",
            minute: "2-digit"

        });

    };


    // ================= UI =================

    return (

        <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-background">

            {/* ================= HEADER ================= */}

            <DirectChatHeader
                developer={developer}
                conversationId={conversationId}
                onConnectionChange={onConnectionChange}
                onChatCleared={handleChatCleared}
            />


            {/* ================= REALTIME STATUS ================= */}

            {!connected && realtimeError && (

                <div className="flex items-center justify-center gap-2 border-b border-border bg-surface px-4 py-2 text-xs text-yellow-400">

                    <WifiOff size={14} />

                    {realtimeError}

                </div>

            )}


            {/* ================= MESSAGE AREA ================= */}

            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-6 sm:px-6">

                {loading ? (

                    <div className="flex flex-1 items-center justify-center">

                        <LoaderCircle
                            size={25}
                            className="animate-spin text-muted"
                        />

                    </div>

                ) : messages.length === 0 ? (

                    <div className="flex flex-1 flex-col items-center justify-center text-center">

                        <div className="mb-4 flex size-16 items-center justify-center rounded-full border border-border bg-surface">

                            <MessageSquare
                                size={26}
                                className="text-muted"
                            />

                        </div>

                        <h3 className="font-semibold">

                            {error
                                ? "Could not load messages"
                                : "Start a conversation"
                            }

                        </h3>

                        <p className="mt-2 text-sm text-muted">

                            {error
                                ? "Try refreshing the conversation."
                                : `Send your first message to ${developer.name}.`
                            }

                        </p>

                        {error && (

                            <button
                                type="button"
                                onClick={() => void refreshMessages()}
                                className="mt-4 rounded-lg border border-border px-4 py-2 text-sm hover:bg-surface-hover"
                            >

                                Retry

                            </button>

                        )}

                    </div>

                ) : (

                    <div className="flex flex-col gap-4">

                        {messages.map(message => {

                            const isOwn =
                                message.senderId === currentUserId;

                            return (

                                <div
                                    key={message.id}
                                    className={`flex ${
                                        isOwn
                                            ? "justify-end"
                                            : "justify-start"
                                    }`}
                                >

                                    {/* ================= MESSAGE BUBBLE ================= */}

                                    <div className={`max-w-[80%] rounded-2xl px-4 py-3 sm:max-w-[70%] ${
                                        isOwn
                                            ? "rounded-br-sm bg-primary text-primary-foreground"
                                            : "rounded-bl-sm border border-border bg-surface text-foreground"
                                    }`}>

                                        {/* ================= CONTENT ================= */}

                                        <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed">

                                            {message.content}

                                        </p>


                                        {/* ================= MESSAGE STATUS ================= */}

                                        <div className={`mt-2 flex items-center justify-end gap-1.5 text-[10px] ${
                                            isOwn
                                                ? "text-primary-foreground/60"
                                                : "text-muted"
                                        }`}>

                                            {formatTime(message.createdAt)}

                                            {isOwn && (

                                                message.readAt ? (

                                                    <CheckCheck
                                                        size={14}
                                                        className="text-blue-600"
                                                    />

                                                ) : (

                                                    <Check size={14} />

                                                )

                                            )}

                                        </div>

                                    </div>

                                </div>

                            );

                        })}

                    </div>

                )}

                <div ref={bottomRef} />

            </div>


            {/* ================= MESSAGE INPUT ================= */}

            <div className="border-t border-border p-4">

                {/* ================= ERROR ================= */}

                {error && (

                    <p
                        role="alert"
                        className="mb-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400"
                    >

                        {error}

                    </p>

                )}


                {/* ================= FORM ================= */}

                <form
                    onSubmit={handleSubmit}
                    className="flex items-center gap-3 rounded-xl border border-border bg-surface p-2"
                >

                    <input
                        type="text"
                        value={content}
                        maxLength={4000}
                        disabled={sending || loading}
                        onChange={event => setContent(event.target.value)}
                        placeholder="Type a message..."
                        className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted disabled:opacity-50"
                    />


                    {/* ================= SEND BUTTON ================= */}

                    <button
                        type="submit"
                        aria-label="Send message"
                        disabled={
                            !content.trim() ||
                            sending ||
                            loading
                        }
                        className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
                    >

                        {sending ? (

                            <LoaderCircle
                                size={18}
                                className="animate-spin"
                            />

                        ) : (

                            <Send size={18} />

                        )}

                    </button>

                </form>

            </div>

        </section>

    );

}
