"use client";

import { useState } from "react";
import type { Developer } from "@/types";
import type { Project } from "@/types/project";

export function useDashboardSearch(
    projects: Project[],
    developers: Developer[],
    outsideDevelopers: Developer[]
) {
    const [search, setSearch] = useState("");
    const query = search.trim().toLowerCase();

    function matchesDeveloper(developer: Developer) {
        return developer.name.toLowerCase().includes(query)
            || (developer.role ?? "").toLowerCase().includes(query);
    }

    return {
        search,
        setSearch,
        filteredProjects: projects.filter(project =>
            project.name.toLowerCase().includes(query)
        ),
        filteredDevelopers: developers.filter(matchesDeveloper),
        filteredOutsideDevelopers: outsideDevelopers.filter(matchesDeveloper)
    };
}
