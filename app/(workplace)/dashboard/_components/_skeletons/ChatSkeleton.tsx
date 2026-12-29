export default function ChatSkeleton() {

    const messages = [
        { isOwn: false, width: "w-20" },
        { isOwn: true, width: "w-32" },
        { isOwn: false, width: "w-28" },
        { isOwn: false, width: "w-16" },
        { isOwn: true, width: "w-20" },
        { isOwn: false, width: "w-24" },
        { isOwn: true, width: "w-36" }
    ];

    return (
        <div
            role="status"
            aria-label="Loading messages"
            className="flex h-full w-full flex-col gap-6 overflow-hidden p-4 motion-safe:animate-pulse"
        >

            {messages.map((message, index) => (
                <div
                    key={index}
                    className={`flex items-start gap-3 ${
                        message.isOwn
                            ? "justify-end"
                            : "justify-start"
                    }`}
                >

                    {/* ================= SENDER AVATAR ================= */}

                    {!message.isOwn && (
                        <div className="size-9 shrink-0 rounded-full bg-surface-hover" />
                    )}


                    {/* ================= MESSAGE BUBBLE ================= */}

                    <div
                        className={`space-y-3 px-4 py-3 ${
                            message.isOwn
                                ? "rounded-xl rounded-tr-sm bg-primary-soft"
                                : "rounded-xl rounded-tl-sm border border-border bg-surface"
                        }`}
                    >

                        {/* Sender Name */}

                        {!message.isOwn && (
                            <div className="h-3 w-32 rounded bg-surface-hover" />
                        )}


                        {/* Message Content */}

                        <div
                            className={`h-4 rounded ${
                                message.width
                            } ${
                                message.isOwn
                                    ? "bg-border"
                                    : "bg-surface-hover"
                            }`}
                        />


                        {/* Message Timestamp */}

                        <div
                            className={`ml-auto h-2 w-12 rounded ${
                                message.isOwn
                                    ? "bg-border"
                                    : "bg-surface-hover"
                            }`}
                        />

                    </div>

                </div>
            ))}

        </div>
    );
}