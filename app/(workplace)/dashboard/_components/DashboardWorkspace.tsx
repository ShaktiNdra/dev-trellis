
"use client";

import ChatHeader from "./ChatHeader";
import ProjectTabs from "./ProjectTabs";
import ChatMessages from "./ChatMessages";
import MessageInput from "./MessageInput";
import ProjectMembers from "./ProjectMembers";
import ProjectTasks from "./ProjectTasks";
import DeveloperWorkspace from "./_developer/DeveloperWorkspace";

import type { CurrentUser } from "@/types/user";
import type { Developer } from "@/types";
import type { Project } from "@/types/project";

import type { useDashboardNavigation }
    from "../_hooks/useDashboardNavigation";

import type { useProjectMessages }
    from "../_hooks/useProjectMessages";


// ================= PROPS =================

interface Props {
    user: CurrentUser;
    projects: Project[];
    developers: Developer[];
    outsideDevelopers: Developer[];
    navigation: ReturnType<typeof useDashboardNavigation>;
    messaging: ReturnType<typeof useProjectMessages>;
    onRequestsChange: () => Promise<void>;
}


// ================= COMPONENT =================

export default function DashboardWorkspace({
    user,
    projects,
    developers,
    outsideDevelopers,
    navigation,
    messaging,
    onRequestsChange
}: Props) {


    // ================= NAVIGATION =================

    const {
        selectedId,
        activeTab,
        setActiveTab,
        mobileChat,
        setMobileChat
    } = navigation;


    // ================= MESSAGING =================

    const {
        messages,
        loadingMessages,
        messageError,
        handleSendMessage
    } = messaging;


    // ================= SELECTION =================

    const selectedProject = projects.find(
        project => project.id === selectedId
    );

    const selectedDeveloper = selectedProject
        ? undefined
        : developers.find(dev => dev.id === selectedId)
        ?? outsideDevelopers.find(dev => dev.id === selectedId);

    const selected = selectedProject ?? selectedDeveloper;


    // ================= UI =================

    return (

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
            {/* ================= PROJECT HEADER ================= */}

            {selectedProject && (

                <ChatHeader
                    key={`header-${selectedProject.id}`}
                    selected={selectedProject}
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

                            {messageError ? (

                                <div className="flex flex-1 items-center justify-center p-5">

                                    <div
                                        role="alert"
                                        className="rounded-lg border
                                            border-red-500/20 bg-red-500/10
                                            px-4 py-3 text-center
                                            text-sm text-red-400"
                                    >
                                        {messageError}
                                    </div>

                                </div>

                            ) : (

                                <ChatMessages
                                    key={`chat-${selectedProject.id}`}
                                    messages={messages[selectedProject.id] ?? []}
                                    projectId={selectedProject.id}
                                    currentUserId={user.id}
                                    loading={loadingMessages}
                                />

                            )}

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

                </>
            )}


            {/* ================= DEVELOPER WORKSPACE ================= */}

            {selectedDeveloper && (

                <DeveloperWorkspace
                    key={selectedDeveloper.id}
                    developer={selectedDeveloper}
                    currentUserId={user.id}
                    onRequestsChange={onRequestsChange}
                />

            )}

        </section>

    );

}
