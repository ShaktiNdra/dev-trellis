
"use client";

import { useState } from "react";

import {
    Mail,
    ChevronDown,
    ChevronRight,
    LoaderCircle
} from "lucide-react";

import DeveloperAvatar from "./DeveoperAvastar";

import type {
    IncomingRequest
} from "../../_hooks/useMessageRequests.ts";


// ================= PROPS =================

interface Props {
    requests: IncomingRequest[];
    loading: boolean;
    error: string;
    search: string;
    selectedId: string | null;
    onSelect: (request: IncomingRequest) => void;
    onRefresh: () => Promise<void>;
}


// ================= COMPONENT =================

export default function MessageRequests({
    requests,
    loading,
    error,
    search,
    selectedId,
    onSelect,
    onRefresh
}: Props) {


    // ================= LOCAL STATE =================

    const [expanded, setExpanded] = useState(true);


    // ================= FILTER REQUESTS =================

    const filteredRequests = requests.filter(request =>

        (request.name ?? "Unknown Developer")
            .toLowerCase()
            .includes(search.trim().toLowerCase())

    );


    // ================= EMPTY SECTION =================

    if (
        !loading &&
        !error &&
        filteredRequests.length === 0
    ) {

        return null;

    }


    // ================= UI =================

    return (

        <section className="flex flex-col gap-2">


            {/* ================= SECTION HEADER ================= */}

            <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpanded(previous => !previous)}
                className="flex w-full cursor-pointer
                    items-center justify-between px-2 py-1"
            >

                <div className="flex items-center gap-2">

                    {expanded ? (

                        <ChevronDown
                            size={14}
                            className="text-muted"
                        />

                    ) : (

                        <ChevronRight
                            size={14}
                            className="text-muted"
                        />

                    )}

                    <h3 className="text-[10px] font-semibold
                        uppercase tracking-widest text-muted">

                        Message Requests

                    </h3>

                </div>


                {/* ================= REQUEST COUNT ================= */}

                {requests.length > 0 && (

                    <span className="flex min-w-5 items-center
                        justify-center rounded-full bg-primary
                        px-1.5 py-0.5 text-[10px]
                        font-semibold text-primary-foreground">

                        {requests.length}

                    </span>

                )}

            </button>


            {/* ================= REQUEST CONTENT ================= */}

            {expanded && (

                <div className="flex flex-col gap-1">


                    {/* ================= LOADING ================= */}

                    {loading && (

                        <div className="flex items-center
                            justify-center py-4">

                            <LoaderCircle
                                size={18}
                                className="animate-spin text-muted"
                            />

                        </div>

                    )}


                    {/* ================= ERROR ================= */}

                    {error && (

                        <div className="rounded-lg border
                            border-red-500/20 bg-red-500/10
                            px-3 py-3">

                            <p
                                role="alert"
                                className="text-xs text-red-400"
                            >

                                {error}

                            </p>

                            <button
                                type="button"
                                onClick={() => void onRefresh()}
                                className="mt-2 cursor-pointer
                                    text-xs text-muted
                                    hover:text-foreground"
                            >

                                Try again

                            </button>

                        </div>

                    )}


                    {/* ================= REQUEST LIST ================= */}

                    {filteredRequests.map(request => {

                        const name =
                            request.name?.trim() ||
                            "Unknown Developer";

                        const isSelected =
                            selectedId === request.senderId;


                        return (

                            <button
                                type="button"
                                key={request.requestId}
                                onClick={() => onSelect(request)}
                                className={`
                                    group flex w-full cursor-pointer
                                    items-center gap-3 rounded-xl
                                    border px-3 py-3 text-left
                                    transition-colors duration-200

                                    ${isSelected
                                        ? "border-primary/20 bg-primary-soft"
                                        : "border-transparent hover:bg-surface-hover"
                                    }
                                `}
                            >


                                {/* ================= AVATAR ================= */}

                                <DeveloperAvatar
                                    developerId={request.senderId}
                                    name={name}
                                    image={request.image}
                                    size={40}
                                />


                                {/* ================= DEVELOPER DETAILS ================= */}

                                <div className="min-w-0 flex-1">

                                    <h4 className="truncate text-sm
                                        font-medium text-foreground">

                                        {name}

                                    </h4>

                                    <p className="mt-0.5 truncate
                                        text-xs text-muted">

                                        Sent a message request

                                    </p>

                                </div>


                                {/* ================= REQUEST INDICATOR ================= */}

                                <div className="flex shrink-0
                                    items-center gap-2">

                                    <Mail
                                        size={15}
                                        strokeWidth={1.8}
                                        className="text-muted
                                            transition-colors
                                            group-hover:text-primary"
                                    />

                                    <span
                                        aria-label="Pending request"
                                        className="size-1.5
                                            rounded-full bg-blue-400"
                                    />

                                </div>

                            </button>

                        );

                    })}

                </div>

            )}

        </section>

    );

}
