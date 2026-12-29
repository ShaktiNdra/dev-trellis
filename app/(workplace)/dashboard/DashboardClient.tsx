
"use client";

import { useState } from "react";

import WorkspaceSidebar from "./_components/WorkspaceSidebar";
import DashboardWorkspace from "./_components/DashboardWorkspace";

import { useDashboardNavigation } from "./_hooks/useDashboardNavigation";
import { useProjectMessages } from "./_hooks/useProjectMessages";
import { useDashboardSearch } from "./_hooks/useDashboardSearch";
import { useMessageRequests } from "./_hooks/useMessageRequests";

import type {
    IncomingRequest
} from "./_hooks/useMessageRequests.ts";

import { transformDeveloper } from "./_utils/transformDeveloper";
import { transformProject } from "./_utils/transformProject";

import type { Developer } from "@/types";

import type {
    CurrentUser,
    CollegeDeveloper
} from "@/types/user";

import type { MyProject } from "@/types/project";


// ================= PROPS =================

interface DashboardProps {
    user: CurrentUser;
    collegeDevelopers: CollegeDeveloper[];
    outsideDevelopers: CollegeDeveloper[];
    myProjects: MyProject[];
}


// ================= COMPONENT =================

export default function DashboardClient({
    user,
    collegeDevelopers,
    outsideDevelopers,
    myProjects
}: DashboardProps) {


    // ================= NAVIGATION =================

    const navigation = useDashboardNavigation(
        myProjects[0]?.id ?? ""
    );


    // ================= REQUEST DEVELOPERS =================

    const [requestDevelopers, setRequestDevelopers] =
        useState<Developer[]>([]);


    // ================= SELECTED PROJECT =================

    const selectedProjectId = myProjects.find(
        project => project.id === navigation.selectedId
    )?.id;


    // ================= PROJECT MESSAGING =================

    const messaging = useProjectMessages(
        selectedProjectId,
        navigation.activeTab
    );


    // ================= TRANSFORM PROJECTS =================

    const projects = myProjects.map(project =>
        transformProject(project, messaging.messages)
    );


    // ================= TRANSFORM DEVELOPERS =================

    const developers =
        collegeDevelopers.map(transformDeveloper);

    const outsideProfiles =
        outsideDevelopers.map(transformDeveloper);


    // ================= MESSAGE REQUESTS =================

    const messageRequests = useMessageRequests(user.id);


    // ================= SEARCH =================

    const search = useDashboardSearch(
        projects,
        developers,
        outsideProfiles
    );


    // ================= MERGE REQUEST DEVELOPERS =================

    const allOutsideDevelopers = [

        ...outsideProfiles,

        ...requestDevelopers.filter(requestDeveloper =>

            !developers.some(
                developer => developer.id === requestDeveloper.id
            ) &&

            !outsideProfiles.some(
                developer => developer.id === requestDeveloper.id
            )

        )

    ];


    // ================= SELECT REQUEST DEVELOPER =================

    const handleSelectRequest = (
        request: IncomingRequest
    ) => {

        const existingDeveloper = [

            ...developers,
            ...outsideProfiles,
            ...requestDevelopers

        ].find(
            developer => developer.id === request.senderId
        );


        // ================= REGISTER NEW DEVELOPER =================

        if (!existingDeveloper) {

            const name =
                request.name?.trim() || "Unknown Developer";

            const developer: Developer = {

                id: request.senderId,

                name,

                image: request.image,

                initials: name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map(word => word.charAt(0))
                    .join("")
                    .toUpperCase(),

                role: "Developer"

            };

            setRequestDevelopers(previous => [

                ...previous.filter(
                    item => item.id !== developer.id
                ),

                developer

            ]);

        }


        // ================= OPEN DEVELOPER WORKSPACE =================

        navigation.selectConversation(request.senderId);

    };

    // ================= UI =================

    return (

        <main className="flex h-dvh overflow-hidden bg-background text-foreground">


            {/* ================= WORKSPACE SIDEBAR ================= */}

            <WorkspaceSidebar
                user={user}
                navigation={navigation}
                search={search}
                messageRequests={messageRequests}
                onSelectRequest={handleSelectRequest}
            />


            {/* ================= DASHBOARD WORKSPACE ================= */}

            <DashboardWorkspace
                user={user}
                projects={projects}
                developers={developers}
                outsideDevelopers={allOutsideDevelopers}
                navigation={navigation}
                messaging={messaging}
                onRequestsChange={messageRequests.refresh}
            />

        </main>

    );

}
