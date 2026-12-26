"use client";

import { useState, useEffect } from "react";

import NavigationRail from "./_components/_leftSideBar/NavigationRail";
import WorkspaceSidebar from "./_components/_leftSideBar/WorkspaceSidebar";
import ChatHeader from "./_components/ChatHeader";
import ProjectTabs from "./_components/ProjectTabs";
import ChatMessages from "./_components/ChatMessages";
import MessageInput from "./_components/MessageInput";
import DeveloperProfile from "./_components/DeveloperProfile";
import ProjectMembers from "./_components/ProjectMembers";
import ProjectTasks from "./_components/ProjectTasks";

import type {
    Developer,
    Filter,
    ProjectTab,
    Navigation,
} from "@/types";

import type { Message } from "@/types/message";

import type {
    CurrentUser,
    CollegeDeveloper
} from "@/types/user";

import type {
    Project,
    MyProject
} from "@/types/project";


// ================= PROPS =================

interface DashboardProps {
    user: CurrentUser;
    collegeDevelopers: CollegeDeveloper[];
    myProjects: MyProject[];
}


// ================= DASHBOARD =================

export default function DashboardClient({
    user,
    collegeDevelopers,
    myProjects
}: DashboardProps) {


    // ================= STATES =================

    const [filter, setFilter] =
        useState<Filter>("All");

    const [search, setSearch] =
        useState("");

    const [activeNav, setActiveNav] =
        useState<Navigation>("Messages");

    const [selectedId, setSelectedId] =
        useState(myProjects[0]?.id ?? "");

    const [activeTab, setActiveTab] =
        useState<ProjectTab>("Chat");

    const [mobileChat, setMobileChat] =
        useState(false);

    const [messages, setMessages] =
        useState<Record<string, Message[]>>({});

    const [loadingMessages, setLoadingMessages] =
        useState(false);

    const [messageError, setMessageError] =
        useState("");


    // ================= PROJECT TRANSFORMATION =================

    const projects: Project[] = myProjects.map((project) => {

        const projectMessages =
            messages[project.id] ?? [];

        const lastMessage =
            projectMessages[projectMessages.length - 1];

        return {
            ...project,

            initials: project.name
                .trim()
                .split(/\s+/)
                .map(word => word.charAt(0))
                .slice(0, 2)
                .join("")
                .toUpperCase() || "P",

            message: lastMessage?.content ?? "No messages yet",

            time: lastMessage
                ? new Date(lastMessage.createdAt)
                    .toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true
                    })
                : "",

            unread: 0,

            members: project.memberCount,
        };

    });


    // ================= DEVELOPER TRANSFORMATION =================

    const developers: Developer[] = collegeDevelopers.map(
        (developer) => ({
            id: developer.id,
            name: developer.name?.trim() || "Developer",
            initials: developer.name
                ?.trim()
                .split(/\s+/)
                .map(word => word.charAt(0))
                .slice(0, 2)
                .join("")
                .toUpperCase() || "D",
            role: "Developer",
            image: developer.image
        })
    );


    // ================= SELECTED CONVERSATION =================

    const selectedProject = projects.find(
        (project) => project.id === selectedId
    );

    const selectedDeveloper = selectedProject
        ? undefined
        : developers.find(
            (developer) => developer.id === selectedId
        );

    const selected = selectedProject ?? selectedDeveloper;

    const selectedProjectId = selectedProject?.id;


    // ================= FETCH PROJECT MESSAGES =================

    useEffect(() => {

        if (!selectedProjectId || activeTab !== "Chat") {
            setLoadingMessages(false);
            setMessageError("");
            return;
        }

        const controller = new AbortController();


        async function fetchMessages(projectId: string) {

            setLoadingMessages(true);
            setMessageError("");

            try {

                const response = await fetch(
                    `/api/project/${projectId}/messages`,
                    {
                        method: "GET",
                        cache: "no-store",
                        signal: controller.signal
                    }
                );


                // ================= CHECK RESPONSE =================

                const contentType =
                    response.headers.get("content-type") ?? "";

                if (!contentType.includes("application/json")) {

                    console.error("MESSAGING API ERROR:", {
                        status: response.status,
                        url: response.url,
                        redirected: response.redirected,
                        contentType
                    });

                    throw new Error(
                        `Messaging API returned a non-JSON response (${response.status})`
                    );
                }


                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Failed to fetch messages"
                    );
                }

                if (controller.signal.aborted) return;


                // ================= VALIDATE RESPONSE =================

                if (!Array.isArray(result.data)) {
                    throw new Error("Invalid messages response");
                }

                const fetchedMessages: Message[] = result.data;


                // ================= UPDATE MESSAGE STATE =================

                setMessages((previous) => {

                    const merged = new Map<string, Message>();

                    for (
                        const message of previous[projectId] ?? []
                    ) {
                        merged.set(message.id, message);
                    }

                    for (const message of fetchedMessages) {
                        merged.set(message.id, message);
                    }

                    const sortedMessages = Array
                        .from(merged.values())
                        .sort((a, b) =>
                            new Date(a.createdAt).getTime() -
                            new Date(b.createdAt).getTime() ||
                            a.id.localeCompare(b.id)
                        );

                    return {
                        ...previous,
                        [projectId]: sortedMessages
                    };

                });

            } catch (error) {

                if (controller.signal.aborted) return;

                setMessageError(
                    error instanceof Error
                        ? error.message
                        : "Failed to fetch messages"
                );

            } finally {

                if (!controller.signal.aborted) {
                    setLoadingMessages(false);
                }

            }
        }


        fetchMessages(selectedProjectId);


        // ================= CLEANUP =================

        return () => {
            controller.abort();
        };

    }, [selectedProjectId, activeTab]);


    // ================= SEARCH FILTERING =================

    const filteredProjects = projects.filter(
        (project) =>
            project.name
                .toLowerCase()
                .includes(search.toLowerCase())
    );

    const filteredDevelopers = developers.filter(
        (developer) =>
            developer.name
                .toLowerCase()
                .includes(search.toLowerCase())
    );


    // ================= NAVIGATION =================

    function handleNavigation(name: Navigation) {

        setActiveNav(name);

        if (name === "Projects") {

            setFilter("Projects");

        } else if (name === "College") {

            setFilter("College");

        } else if (name === "Messages") {

            setFilter("All");

        }
    }


    // ================= SELECT CONVERSATION =================

    function selectConversation(id: string) {

        setSelectedId(id);
        setActiveTab("Chat");
        setMobileChat(true);
        setMessageError("");

    }


    // ================= SEND MESSAGE =================

    function handleSendMessage(newMessage: Message) {

        setMessages((previous) => {

            const projectMessages =
                previous[newMessage.projectId] ?? [];

            const alreadyExists = projectMessages.some(
                (message) => message.id === newMessage.id
            );

            if (alreadyExists) {
                return previous;
            }

            return {
                ...previous,

                [newMessage.projectId]: [

                    ...projectMessages,

                    newMessage

                ].sort((a, b) =>
                    new Date(a.createdAt).getTime() -
                    new Date(b.createdAt).getTime() ||
                    a.id.localeCompare(b.id)
                )

            };

        });

    }


    // ================= UI =================

    return (
        <main className="flex h-dvh overflow-hidden bg-background text-foreground">


            {/* ================= NAVIGATION RAIL ================= */}

            <NavigationRail
                activeNav={activeNav}
                onNavigate={handleNavigation}
                user={user}
            />
            {/* ================= WORKSPACE SIDEBAR ================= */}

            <WorkspaceSidebar
                name={user.name ?? "Developer"}
                projects={filteredProjects}
                developers={filteredDevelopers}
                filter={filter}
                search={search}
                selectedId={selectedId}
                mobileChat={mobileChat}
                onFilterChange={setFilter}
                onSearchChange={setSearch}
                onSelect={selectConversation}
            />


            {/* ================= MAIN WORKSPACE ================= */}

            <section
                className={`${mobileChat ? "flex" : "hidden md:flex"}
                    min-w-0 flex-1 flex-col bg-background`}
            >


                {/* ================= EMPTY WORKSPACE ================= */}

                {!selected && (

                    <div className="flex flex-1 flex-col items-center justify-center gap-2">

                        <h2 className="text-xl font-semibold">
                            Welcome to Dev Trellis
                        </h2>

                        <p className="text-sm text-muted">
                            Select a project or developer to get started.
                        </p>

                    </div>

                )}


                {/* ================= CHAT HEADER ================= */}

                {selected && (

                    <ChatHeader
                        key={`header-${selected.id}`}
                        selected={selected}
                        onBack={() => setMobileChat(false)}
                        developers={developers}
                    />

                )}


                {/* ================= PROJECT WORKSPACE ================= */}

                {selectedProject && (

                    <>

                        <ProjectTabs
                            activeTab={activeTab}
                            onTabChange={setActiveTab}
                        />


                        {/* ================= CHAT TAB ================= */}

                        {activeTab === "Chat" && (

                            <>

                                {/* Fetch Error */}

                                {messageError ? (

                                    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-5">

                                        <div
                                            role="alert"
                                            className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-center text-sm text-red-400"
                                        >
                                            {messageError}
                                        </div>

                                        <p className="text-xs text-muted">
                                            Unable to load project messages.
                                        </p>

                                    </div>

                                ) : (

                                    <ChatMessages
                                        key={`chat-${selectedProject.id}`}
                                        messages={
                                            messages[selectedProject.id] ?? []
                                        }
                                        projectId={selectedProject.id}
                                        currentUserId={user.id}
                                        loading={loadingMessages}
                                    />

                                )}


                                {/* Message Input */}

                                <MessageInput
                                    key={`input-${selectedProject.id}`}
                                    projectId={selectedProject.id}
                                    onSend={handleSendMessage}
                                />

                            </>

                        )}


                        {/* ================= MEMBERS TAB ================= */}

                        {activeTab === "Members" && (

                            <ProjectMembers
                                key={`members-${selectedProject.id}`}
                                projectId={selectedProject.id}
                            />

                        )}


                        {/* ================= TASKS TAB ================= */}

                        {activeTab === "Tasks" && (

                            <ProjectTasks
                                key={`tasks-${selectedProject.id}`}
                                projectId={selectedProject.id}
                                role={selectedProject.role}
                                currentUserId={user.id}
                            />

                        )}


                        {/* ================= OTHER TABS ================= */}

                        {/* {activeTab !== "Chat" &&
                            activeTab !== "Members" &&
                            activeTab !== "Tasks" && (

                                <ProjectModule
                                    key={`${selectedProject.id}-${activeTab}`}
                                    activeTab={activeTab}
                                />

                            )} */}

                    </>

                )}


                {/* ================= DEVELOPER PROFILE ================= */}

                {selectedDeveloper && (

                    <DeveloperProfile
                        key={`developer-${selectedDeveloper.id}`}
                        developer={selectedDeveloper}
                    />

                )}

            </section>

        </main>
    );
}