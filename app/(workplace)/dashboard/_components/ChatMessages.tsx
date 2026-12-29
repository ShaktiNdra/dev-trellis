
"use client";

import { useEffect, useRef } from "react";

import {
    MessageSquare,
    LoaderCircle
} from "lucide-react";

import type { Message } from "@/types/message";

import GitHubActivityMessage from "./GitHubActivityMessage";


// ================= PROPS =================

interface Props {
    messages: Message[];
    projectId: string;
    currentUserId: string;
    loading?: boolean;
}


// ================= COMPONENT =================

export default function ChatMessages({
    messages,
    projectId,
    currentUserId,
    loading = false
}: Props) {

    const bottomRef = useRef<HTMLDivElement>(null);


    // ================= AUTO SCROLL =================

    useEffect(() => {

        bottomRef.current?.scrollIntoView({
            behavior: "instant"
        });

    }, [messages, projectId, loading]);


    // ================= FORMAT TIME =================

    const formatTime = (date: string) => {

        return new Date(date).toLocaleTimeString("en-IN", {

            hour: "2-digit",

            minute: "2-digit",

            hour12: true

        });

    };


    // ================= FORMAT DATE =================

    const formatDate = (date: string) => {

        const messageDate = new Date(date);

        const today = new Date();

        const yesterday = new Date();

        yesterday.setDate(today.getDate() - 1);

        if (
            messageDate.toDateString() ===
            today.toDateString()
        ) {

            return "Today";

        }

        if (
            messageDate.toDateString() ===
            yesterday.toDateString()
        ) {

            return "Yesterday";

        }

        return messageDate.toLocaleDateString("en-IN", {

            day: "numeric",

            month: "long",

            year: "numeric"

        });

    };


    // ================= GET INITIALS =================

    const getInitials = (name: string) => {

        return name
            .trim()
            .split(/\s+/)
            .map((word) => word[0])
            .slice(0, 2)
            .join("")
            .toUpperCase();

    };


    // ================= LOADING STATE =================

    if (loading) {

        return (

            <div className="flex flex-1 flex-col items-center justify-center gap-3">

                <LoaderCircle
                    size={24}
                    className="animate-spin text-primary"
                />

                <p className="text-sm text-muted">

                    Loading messages...

                </p>

            </div>

        );

    }


    // ================= CHAT MESSAGES =================

    return (

        <div className="min-h-0 flex-1 overflow-y-auto p-5 md:p-7 bg-[radial-gradient(var(--color-border)_0.7px,transparent_0.7px)] bg-size-[24px_24px]">

            <div className="space-y-6">

                {messages.map((msg, index) => {


                    // ================= MESSAGE INFORMATION =================

                    const own =
                        msg.senderId === currentUserId;

                    const senderName =
                        msg.senderName?.trim() ||
                        (
                            msg.senderId
                                ? "Unknown User"
                                : "Deleted User"
                        );

                    const isGitHubMessage =
                        msg.type === "github_push" ||
                        msg.type === "github_pull_request";


                    // ================= DATE SEPARATOR =================

                    const showDate =
                        index === 0 ||
                        new Date(msg.createdAt).toDateString() !==
                        new Date(
                            messages[index - 1].createdAt
                        ).toDateString();


                    return (

                        <div key={msg.id}>


                            {/* ================= DATE ================= */}

                            {showDate && (

                                <div className="mb-8 flex justify-center">

                                    <span className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-muted">

                                        {formatDate(msg.createdAt)}

                                    </span>

                                </div>

                            )}


                            {/* ================= GITHUB MESSAGE ================= */}

                            {isGitHubMessage ? (

                                <GitHubActivityMessage
                                    message={msg}
                                />

                            ) : (


                                /* ================= NORMAL MESSAGE ================= */

                                <div className={`flex items-start gap-3 ${
                                    own
                                        ? "justify-end"
                                        : "justify-start"
                                }`}>


                                    {/* ================= SENDER AVATAR ================= */}

                                    {!own && (

                                        <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface text-xs font-medium text-primary">

                                            {msg.senderImage ? (

                                                <img
                                                    src={msg.senderImage}
                                                    alt={senderName}
                                                    className="size-full object-cover"
                                                    referrerPolicy="no-referrer"
                                                />

                                            ) : (

                                                getInitials(senderName)

                                            )}

                                        </div>

                                    )}


                                    {/* ================= MESSAGE BUBBLE ================= */}

                                    <div className={`max-w-[85%] rounded-xl px-4 py-3 sm:max-w-[70%] ${
                                        own
                                            ? "rounded-tr-sm bg-primary-soft"
                                            : "rounded-tl-sm border border-border bg-surface"
                                    }`}>


                                        {/* Sender Name */}

                                        {!own && (

                                            <p className="mb-1.5 text-xs font-semibold text-primary">

                                                {senderName}

                                            </p>

                                        )}


                                        {/* Message Content */}

                                        <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed">

                                            {msg.content}

                                        </p>


                                        {/* Message Time */}

                                        <div className="mt-2 text-right text-[10px] text-muted">

                                            {formatTime(msg.createdAt)}

                                        </div>

                                    </div>

                                </div>

                            )}

                        </div>

                    );

                })}


                {/* ================= EMPTY STATE ================= */}

                {messages.length === 0 && (

                    <div className="flex flex-col items-center justify-center gap-3 py-24">

                        <div className="flex size-14 items-center justify-center rounded-full border border-border bg-surface">

                            <MessageSquare
                                size={24}
                                className="text-primary"
                            />

                        </div>

                        <h3 className="text-sm font-medium text-foreground">

                            Start the conversation

                        </h3>

                        <p className="text-center text-xs text-muted">

                            No messages yet. Send the first message
                            to your project members.

                        </p>

                    </div>

                )}


                {/* ================= SCROLL TARGET ================= */}

                <div ref={bottomRef} />

            </div>

        </div>

    );

}
