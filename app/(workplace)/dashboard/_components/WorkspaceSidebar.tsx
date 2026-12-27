"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";

import CollegeDevelopers from "./_leftSideBar/CollegeDevelopers";
import OutsideDevelopers from "./_leftSideBar/OutsideDevelopers";
import CreateProjectModal from "./_leftSideBar/CreateProjectModal";
import ProjectModule from "./_leftSideBar/ProjectModule";

import type { CurrentUser } from "@/types/user";

import type {useDashboardNavigation} from "../_hooks/useDashboardNavigation"

import type { useDashboardSearch }
    from "../_hooks/useDashboardSearch";


// ================= PROPS =================

interface Props {
    user: CurrentUser;
    navigation: ReturnType<typeof useDashboardNavigation>;
    search: ReturnType<typeof useDashboardSearch>;
}


// ================= COMPONENT =================

export default function WorkspaceSidebar({
    user,
    navigation,
    search
}: Props) {

    // ================= LOCAL STATE =================

    const [isCreateProjectOpen, setIsCreateProjectOpen] =
        useState(false);


    // ================= NAVIGATION =================

    const {
        filter,
        selectedId,
        mobileChat,
        selectConversation
    } = navigation;


    // ================= SEARCH =================

    const {
        search: searchQuery,
        setSearch,
        filteredProjects,
        filteredDevelopers,
        filteredOutsideDevelopers
    } = search;


    // ================= UI =================

    return (
        <>
            <aside
                className={`${mobileChat ? "hidden md:flex" : "flex"}
                    w-full md:w-[320px] xl:w-87.5
                    shrink-0 flex-col border-r border-border bg-surface`}
            >

                {/* ================= HEADER ================= */}

                <div className="space-y-5 p-5">

                    <div className="flex items-center justify-between">

                        <div>

                            <h1 className="text-2xl font-bold tracking-tight">
                                Dev<span className="text-primary">Trellis.</span>
                            </h1>

                            <p className="mt-1 text-xs text-muted">
                                Welcome, {user.name?.trim().split(/\s+/)[0] || "Developer"}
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
                                hover:text-primary-foreground
                                transition-colors cursor-pointer"
                        >
                            <Plus size={20} />
                        </button>

                    </div>


                    {/* ================= SEARCH ================= */}

                    <div className="relative">

                        <Search
                            size={17}
                            className="absolute left-3 top-1/2
                                -translate-y-1/2 text-muted"
                        />

                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search projects or developers"
                            aria-label="Search projects or developers"
                            className="w-full rounded-lg border
                                border-border bg-background py-2.5
                                pl-10 pr-3 text-sm outline-none
                                placeholder:text-muted focus:border-primary"
                        />

                    </div>

                </div>


                {/* ================= SCROLLABLE LISTS ================= */}

                <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-5">

                    {/* Projects */}

                    {filter !== "College" && (

                        <ProjectModule
                            projects={filteredProjects}
                            selectedId={selectedId}
                            onSelect={selectConversation}
                        />

                    )}


                    {/* Divider */}

                    {filter === "All" && (
                        <div className="mx-2 my-5 border-t border-border" />
                    )}


                    {/* Developers */}

                    {filter !== "Projects" && (
                        <>

                            {/* My College Developers */}

                            <CollegeDevelopers
                                developers={filteredDevelopers}
                                selectedId={selectedId}
                                onSelect={selectConversation}
                            />


                            {/* Divider */}

                            <div className="mx-2 my-5 border-t border-border" />


                            {/* Outside College Developers */}

                            <OutsideDevelopers
                                developers={filteredOutsideDevelopers}
                                selectedId={selectedId}
                                onSelect={selectConversation}
                            />

                        </>
                    )}

                </div>


                {/* ================= FOOTER ================= */}

                <div className="flex items-center gap-2
                    border-t border-border px-5 py-4">

                    <span className="size-2 rounded-full bg-primary" />

                    <span className="text-xs text-muted">
                        Dev Trellis Workspace
                    </span>

                </div>

            </aside>


            {/* ================= CREATE PROJECT MODAL ================= */}

            <CreateProjectModal
                isOpen={isCreateProjectOpen}
                onClose={() => setIsCreateProjectOpen(false)}
            />

        </>
    );
}