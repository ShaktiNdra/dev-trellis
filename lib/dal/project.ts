import "server-only";

import { db } from "@/drizzle";
import { projects, projectMembers, users } from "@/drizzle/schema";
import { eq, desc, and, count } from "drizzle-orm";
import { getCurrentUser } from "./user";
import { cache } from "react";


// ================= GET MY PROJECTS =================

export const getMyProjects = cache(async () => {

    const currentUser = await getCurrentUser();

    if (!currentUser) return [];


    // ================= MEMBER COUNT =================

    const memberCounts = db
        .select({
            projectId: projectMembers.projectId,
            memberCount: count().as("member_count")
        })
        .from(projectMembers)
        .groupBy(projectMembers.projectId)
        .as("member_counts");


    // ================= FETCH PROJECTS =================

    const myProjects = await db
        .select({
            id: projects.id,
            name: projects.name,
            description: projects.description,
            repoLink: projects.repoLink,
            createdBy: projects.createdBy,
            createdAt: projects.createdAt,
            role: projectMembers.role,
            memberCount: memberCounts.memberCount
        })
        .from(projects)
        .innerJoin(
            projectMembers,
            eq(projects.id, projectMembers.projectId)
        )
        .innerJoin(
            memberCounts,
            eq(projects.id, memberCounts.projectId)
        )
        .where(
            eq(projectMembers.userId, currentUser.id)
        )
        .orderBy(desc(projects.createdAt));

    return myProjects;
});


// ================= GET PROJECT MEMBERS =================

export const getProjectMembers = cache(async (projectId: string) => {

    // Authentication

    const currentUser = await getCurrentUser();

    if (!currentUser) {
        throw new Error("Unauthorized");
    }


    // Authorization

    const [membership] = await db
        .select({
            role: projectMembers.role
        })
        .from(projectMembers)
        .where(
            and(
                eq(projectMembers.projectId, projectId),
                eq(projectMembers.userId, currentUser.id)
            )
        )
        .limit(1);

    if (!membership) {
        throw new Error("Forbidden");
    }


    // Fetch project members

    const members = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
            image: users.image,
            role: projectMembers.role
        })
        .from(projectMembers)
        .innerJoin(
            users,
            eq(projectMembers.userId, users.id)
        )
        .where(
            eq(projectMembers.projectId, projectId)
        );

    return members;
});