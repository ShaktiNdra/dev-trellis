"use client";

import NavigationRail from "./_components/_leftSideBar/NavigationRail";
import WorkspaceSidebar from "./_components/WorkspaceSidebar";

import { useDashboardNavigation } from "./_hooks/useDashboardNavigation";
import { useProjectMessages } from "./_hooks/useProjectMessages";
import { useDashboardSearch } from "./_hooks/useDashboardSearch";

import { transformDeveloper } from "./_utils/transformDeveloper";
import { transformProject } from "./_utils/transformProject";

import type { CurrentUser, CollegeDeveloper } from "@/types/user";
import type { MyProject } from "@/types/project";

import DashboardWorkspace from "./_components/DashboardWorkspace";


interface DashboardProps {
    user: CurrentUser;
    collegeDevelopers: CollegeDeveloper[];
    outsideDevelopers: CollegeDeveloper[];
    myProjects: MyProject[];
}


export default function DashboardClient({
    user,
    collegeDevelopers,
    outsideDevelopers,
    myProjects
}: DashboardProps) {

    const navigation = useDashboardNavigation(
        myProjects[0]?.id ?? ""
    );

    const selectedProjectId = myProjects.find(
        project => project.id === navigation.selectedId
    )?.id;

    const messaging = useProjectMessages(
        selectedProjectId,
        navigation.activeTab
    );

    const projects = myProjects.map(project =>
        transformProject(project, messaging.messages)
    );

    const developers = collegeDevelopers.map(transformDeveloper);

    const outsideProfiles = outsideDevelopers.map(transformDeveloper);

    const search = useDashboardSearch(
        projects,
        developers,
        outsideProfiles
    );

    return (
        <main className="flex h-dvh overflow-hidden bg-background text-foreground">

            <NavigationRail
                activeNav={navigation.activeNav}
                onNavigate={navigation.handleNavigation}
                user={user}
            />

           <WorkspaceSidebar
    user={user}
    navigation={navigation}
    search={search}
/>

            <DashboardWorkspace
                user={user}
                projects={projects}
                developers={developers}
                outsideDevelopers={outsideProfiles}
                navigation={navigation}
                messaging={messaging}
            />

        </main>
    );
}