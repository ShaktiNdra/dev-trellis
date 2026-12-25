"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";

import CollegeDevelopers from "./CollegeDevelopers";
import CreateProjectModal from "./CreateProjectModal";
import { Developer, Filter } from "@/types";
import { Project } from "@/types/project";
import ProjectModule from "./ProjectModule";

interface Props {
    name: string | null;
    projects: Project[];
    developers: Developer[];
    filter: Filter;
    search: string;
    selectedId: string;
    mobileChat: boolean;
    onFilterChange: (filter: Filter) => void;
    onSearchChange: (search: string) => void;
    onSelect: (id: string) => void;
}

export default function WorkspaceSidebar({
    name,
    projects,
    developers,
    filter,
    search,
    selectedId,
    mobileChat,
    onSearchChange,
    onSelect,
}: Props) {

    const [isCreateProjectOpen, setIsCreateProjectOpen] =
        useState(false);

    return (
        <>
            <aside
                className={`${mobileChat ? "hidden md:flex" : "flex"}
                    w-full md:w-[320px] xl:w-87.5
                    shrink-0 flex-col border-r border-border bg-surface`}
            >

                {/* Header */}

                <div className="space-y-5 p-5">

                    <div className="flex items-center justify-between">

                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">
                                Dev<span className="text-primary">Trellis.</span>
                            </h1>

                            <p className="mt-1 text-xs text-muted">
                                Welcome, {name?.trim().split(" ")[0] || "Developer"}
                            </p>
                        </div>

                        {/* Create Project Button */}

                        <button
                            type="button"
                            title="Create Project"
                            aria-label="Create Project"
                            onClick={() => setIsCreateProjectOpen(true)}
                            className="flex size-9 shrink-0 items-center
                                justify-center rounded-lg border
                                border-primary/20 bg-primary/10
                                text-primary hover:bg-primary
                                hover:text-white transition-colors
                                cursor-pointer"
                        >
                            <Plus size={20} />
                        </button>

                    </div>

                    {/* Search */}

                    <div className="relative">

                        <Search
                            size={17}
                            className="absolute left-3 top-1/2
                                -translate-y-1/2 text-muted"
                        />

                        <input
                            type="search"
                            value={search}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder="Search projects or developers"
                            className="w-full rounded-lg border
                                border-border bg-background py-2.5
                                pl-10 pr-3 text-sm outline-none
                                placeholder:text-muted focus:border-primary"
                        />

                    </div>

                </div>

                {/* Scrollable Lists */}

                <div className="flex-1 overflow-y-auto px-3 pb-5">

                    {filter !== "College" && (
                        <ProjectModule
                            projects={projects}
                            selectedId={selectedId}
                            onSelect={onSelect}
                        />
                    )}

                    {filter === "All" && (
                        <div className="mx-2 my-5 border-t border-border" />
                    )}

                    {filter !== "Projects" && (
                        <CollegeDevelopers
                            developers={developers}
                            selectedId={selectedId}
                            onSelect={onSelect}
                        />
                    )}

                </div>

                {/* Footer */}

                <div className="flex items-center gap-2
                    border-t border-border px-5 py-4">

                    <span className="size-2 rounded-full bg-primary" />

                    <span className="text-xs text-muted">
                        Dev Trellis Workspace
                    </span>

                </div>

            </aside>

            {/* Create Project Modal */}

            <CreateProjectModal
                isOpen={isCreateProjectOpen}
                onClose={() => setIsCreateProjectOpen(false)}
            />
        </>
    );
}
