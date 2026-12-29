"use client";

import { useState } from "react";
import Image from "next/image";

import {
    Plus,
    Search,
    X,
    SearchX,
    Settings
} from "lucide-react";

import Link from "next/link";

import MessageRequests from "./_leftSideBar/MessageRequests";
import CollegeDevelopers from "./_leftSideBar/CollegeDevelopers";
import OutsideDevelopers from "./_leftSideBar/OutsideDevelopers";
import CreateProjectModal from "./_leftSideBar/CreateProjectModal";
import ProjectModule from "./_leftSideBar/ProjectModule";
import DeveloperAvatar from "./_leftSideBar/DeveoperAvastar";

import type { CurrentUser } from "@/types/user";

import type { useDashboardNavigation }
    from "../_hooks/useDashboardNavigation";

import type { useDashboardSearch }
    from "../_hooks/useDashboardSearch";


import type {
    IncomingRequest,
    useMessageRequests
} from "../_hooks/useMessageRequests";


// ================= PROPS =================

interface Props {
    user: CurrentUser;
    navigation: ReturnType<typeof useDashboardNavigation>;
    search: ReturnType<typeof useDashboardSearch>;
    messageRequests: ReturnType<typeof useMessageRequests>;
    onSelectRequest: (request: IncomingRequest) => void;
}


// ================= COMPONENT =================

export default function WorkspaceSidebar({
    user,
    navigation,
    search,
    messageRequests,
    onSelectRequest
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


    // ================= DISPLAY CONDITIONS =================

    const isSearching = searchQuery.trim().length > 0;

    const showProjects =
        filter !== "College" &&
        (!isSearching || filteredProjects.length > 0);

    const showCollegeDevelopers =
        filter !== "Projects" &&
        (!isSearching || filteredDevelopers.length > 0);

    const showOutsideDevelopers =
        filter !== "Projects" &&
        (!isSearching || filteredOutsideDevelopers.length > 0);

    const matchingRequests = messageRequests.requests.some(request =>
        (request.name ?? "Unknown Developer")
            .toLowerCase()
            .includes(searchQuery.trim().toLowerCase())
    );

    const showMessageRequests =
        filter !== "Projects" &&
        (matchingRequests || messageRequests.loading || Boolean(messageRequests.error));

    const noResults =
        isSearching &&
        !showProjects &&
        !showCollegeDevelopers &&
        !showOutsideDevelopers &&
        !showMessageRequests;


    // ================= UI =================

    return (
        <>
            <aside
                className={`
                    ${mobileChat ? "hidden md:flex" : "flex"}
                    h-full min-h-0 w-full
                    md:w-[320px] xl:w-87.5
                    shrink-0 flex-col
                    border-r border-border
                    bg-surface
                `}
            >

                {/* ================= HEADER ================= */}

                <header className="shrink-0 px-5 pb-5 pt-6">

                    {/* Brand */}

                    <div className="flex items-center gap-3">

                        <div
                            className="flex size-11 shrink-0
                                items-center justify-center
                                overflow-hidden rounded-xl
                                border border-border bg-background"
                        >

                            <Image
                                src="/logo.png"
                                alt=""
                                width={44}
                                height={44}
                                className="object-contain"
                            />

                        </div>

                        <div className="min-w-0">

                            <h1
                                className="text-xl font-bold
                                    tracking-tight text-foreground"
                            >
                                Dev
                                <span className="text-primary">
                                    Trellis
                                </span>
                                <span className="text-muted">.</span>
                            </h1>

                            <p className="mt-0.5 text-xs text-muted">
                                Developer Workspace
                            </p>

                        </div>

                    </div>


                    {/* ================= SEARCH ================= */}

                    <div className="group relative mt-6">

                        <Search
                            size={17}
                            strokeWidth={1.8}
                            aria-hidden="true"
                            className="pointer-events-none absolute
                                left-3.5 top-1/2 -translate-y-1/2
                                text-muted transition-colors
                                group-focus-within:text-primary"
                        />

                        <input
                            type="text"
                            role="searchbox"
                            value={searchQuery}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Escape") {
                                    setSearch("");
                                }
                            }}
                            placeholder="Search projects or developers"
                            aria-label="Search projects or developers"
                            className="h-11 w-full rounded-xl
                                border border-border
                                bg-background
                                pl-10 pr-10
                                text-sm text-foreground
                                outline-none
                                placeholder:text-muted
                                transition-all duration-200
                                hover:border-primary/30
                                focus:border-primary/50
                                focus:ring-2
                                focus:ring-primary/10"
                        />

                        {/* Clear Search */}

                        {searchQuery && (

                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                aria-label="Clear search"
                                className="absolute right-2 top-1/2
                                    flex size-7 -translate-y-1/2
                                    cursor-pointer items-center
                                    justify-center rounded-lg
                                    text-muted transition-colors
                                    hover:bg-surface-hover
                                    hover:text-foreground"
                            >

                                <X size={15} />

                            </button>

                        )}

                    </div>


                    {/* ================= CREATE PROJECT ================= */}

                    <button
                        type="button"
                        onClick={() => setIsCreateProjectOpen(true)}
                        className="group mt-3 flex h-11 w-full
                            cursor-pointer items-center
                            justify-center gap-2
                            rounded-xl bg-primary
                            text-sm font-semibold
                            text-primary-foreground
                            shadow-sm
                            transition-all duration-200
                            hover:bg-primary-hover
                            active:scale-[0.98]
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-primary/50
                            focus-visible:ring-offset-2
                            focus-visible:ring-offset-surface"
                    >

                        <Plus
                            size={18}
                            strokeWidth={2.2}
                            className="transition-transform
                                duration-200
                                motion-safe:group-hover:rotate-90"
                        />

                        <span>Create Project</span>

                    </button>

                </header>


                {/* ================= DIVIDER ================= */}

                <div className="mx-5 border-t border-border" />


                {/* ================= SCROLLABLE CONTENT ================= */}

                <div
                    className="min-h-0 flex-1 overflow-y-auto
                        overscroll-contain px-3 py-4
                        scrollbar-thin
                        [scrollbar-color:var(--color-border)_transparent]"
                >

                    {/* ================= EMPTY SEARCH ================= */}

                    {noResults && (

                        <div
                            role="status"
                            className="flex flex-col items-center
                                justify-center px-5 py-16 text-center"
                        >

                            <div
                                className="mb-4 flex size-14
                                    items-center justify-center
                                    rounded-2xl border border-border
                                    bg-background"
                            >

                                <SearchX
                                    size={25}
                                    strokeWidth={1.5}
                                    className="text-muted"
                                />

                            </div>

                            <h3 className="text-sm font-semibold">
                                No results found
                            </h3>

                            <p
                                className="mt-2 max-w-56
                                    text-xs leading-5 text-muted"
                            >
                                Try searching for another project,
                                developer or role.
                            </p>

                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                className="mt-4 cursor-pointer
                                    rounded-lg bg-primary-soft
                                    px-4 py-2 text-xs
                                    font-medium text-primary
                                    transition-colors
                                    hover:bg-surface-hover"
                            >
                                Clear search
                            </button>

                        </div>

                    )}


                    {/* ================= MESSAGE REQUESTS ================= */}

                    {showMessageRequests && (
                        <div className="mb-4">
                            <MessageRequests
                                requests={messageRequests.requests}
                                loading={messageRequests.loading}
                                error={messageRequests.error}
                                search={searchQuery}
                                selectedId={selectedId}
                                onSelect={onSelectRequest}
                                onRefresh={messageRequests.refresh}
                            />
                        </div>
                    )}


                    {/* ================= PROJECTS ================= */}

                    {showProjects && (

                        <ProjectModule
                            projects={filteredProjects}
                            selectedId={selectedId}
                            onSelect={selectConversation}
                        />

                    )}


                    {/* ================= DIVIDER ================= */}

                    {showProjects &&
                        (showCollegeDevelopers || showOutsideDevelopers) && (

                            <div
                                className="mx-2 my-5
                                    border-t border-border"
                            />

                        )}


                    {/* ================= MY COLLEGE ================= */}

                    {showCollegeDevelopers && (

                        <CollegeDevelopers
                            developers={filteredDevelopers}
                            selectedId={selectedId}
                            onSelect={selectConversation}
                        />

                    )}


                    {/* ================= DIVIDER ================= */}

                    {showCollegeDevelopers && showOutsideDevelopers && (

                        <div
                            className="mx-2 my-5
                                border-t border-border"
                        />

                    )}


                    {/* ================= EXPLORE DEVELOPERS ================= */}

                    {showOutsideDevelopers && (

                        <OutsideDevelopers
                            developers={filteredOutsideDevelopers}
                            selectedId={selectedId}
                            onSelect={selectConversation}
                        />

                    )}

                </div>


                {/* ================= USER FOOTER ================= */}

                <footer
                    className="shrink-0 border-t
                        border-border p-3"
                >

                    <Link
                        href="/dashboard/profile"
                        className="group flex items-center
                            gap-3 rounded-xl p-2
                            transition-colors duration-200
                            hover:bg-surface-hover
                            focus-visible:outline-2
                            focus-visible:outline-primary"
                    >

                        {/* User Avatar */}

                        <DeveloperAvatar
                            developerId={user.id}
                            name={user.name?.trim() || "Developer"}
                            image={user.image}
                            size={40}
                        />


                        {/* User Information */}

                        <div className="min-w-0 flex-1">

                            <h3
                                className="truncate text-sm
                                    font-semibold text-foreground"
                            >
                                {user.name || "Developer"}
                            </h3>

                            <p
                                className="mt-0.5 truncate
                                    text-xs text-muted"
                            >
                                {user.email}
                            </p>

                        </div>


                        {/* Profile Settings */}

                        <div
                            className="flex size-9 shrink-0
                                items-center justify-center
                                rounded-lg text-muted
                                transition-colors
                                group-hover:text-primary"
                        >

                            <Settings
                                size={18}
                                strokeWidth={1.8}
                                className="transition-transform
                                    duration-300
                                    motion-safe:group-hover:rotate-45"
                            />

                        </div>

                    </Link>

                </footer>

            </aside>


            {/* ================= CREATE PROJECT MODAL ================= */}

            <CreateProjectModal
                isOpen={isCreateProjectOpen}
                onClose={() => setIsCreateProjectOpen(false)}
            />

        </>
    );
}