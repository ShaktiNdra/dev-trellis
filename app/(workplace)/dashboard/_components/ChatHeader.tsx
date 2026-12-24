"use client";

import {
    Search,
    PanelRight,
    MoreVertical,
    ArrowLeft,
    UserPlus
} from "lucide-react";

import type { Project, Developer } from "@/types";
import { useState } from "react";
import AddMemberModal from "./AddMemberModal";

interface Props {
    selected: Project | Developer;
    onBack: () => void;
    developers: Developer[];
}

export default function ChatHeader({
    selected,
    onBack,
    developers
}: Props) {

    const isProject = "members" in selected;

    const [isAddMemberOpen, setIsAddMemberOpen] =
        useState(false);

    return (
        <>
            {/* Add Member Modal */}

            {isProject && (
                <AddMemberModal
                    key={selected.id}
                    isOpen={isAddMemberOpen}
                    onClose={() => setIsAddMemberOpen(false)}
                    projectId={selected.id}
                    developers={developers}
                />
            )}

            {/* Chat Header */}

            <header className="flex shrink-0 items-center justify-between border-b border-border bg-surface px-5 py-4">

                <div className="flex min-w-0 items-center gap-3">

                    <button
                        onClick={onBack}
                        aria-label="Back to conversations"
                        className="text-muted md:hidden"
                    >
                        <ArrowLeft size={21} />
                    </button>

                    <div className={`flex size-11 shrink-0 items-center justify-center bg-primary-soft text-sm font-semibold text-primary
                        ${isProject ? "rounded-xl" : "rounded-full"}`}
                    >
                        
                    </div>

                    <div className="min-w-0">

                        <h2 className="truncate text-base font-semibold">
                            {selected.name}
                        </h2>

                        <p className="mt-1 truncate text-xs text-muted">
                            {isProject
                                ? `Project group · ${selected.members} members`
                                : "Developer · Same college"}
                        </p>

                    </div>

                </div>

                <div className="flex items-center gap-5 text-muted">

                    {/* Add Member */}

                    {isProject && (
                        <button
                            onClick={() => setIsAddMemberOpen(true)}
                            aria-label="Add member"
                            title="Add member"
                            className="hover:text-primary"
                        >
                            <UserPlus size={20} />
                        </button>
                    )}

                    {/* Search */}

                    <button
                        aria-label="Search conversation"
                        className="hover:text-primary"
                    >
                        <Search size={19} />
                    </button>

                    {/* Conversation Details */}

                    <button
                        aria-label="Conversation details"
                        className="hidden hover:text-primary sm:block"
                    >
                        <PanelRight size={19} />
                    </button>

                    {/* More Options */}

                    <button
                        aria-label="More options"
                        className="hover:text-primary"
                    >
                        <MoreVertical size={20} />
                    </button>

                </div>

            </header>
        </>
    );
}