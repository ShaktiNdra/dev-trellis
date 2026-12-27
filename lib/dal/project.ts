import "server-only";

import { db } from "@/drizzle";

import {
    projects,
    projectMembers,
    users,
    messages
} from "@/drizzle/schema";

import {
    eq,
    desc,
    and,
    count,
    sql
} from "drizzle-orm";

import { getCurrentUser } from "./user";
import { cache } from "react";


// ================= GET MY PROJECTS =================

export const getMyProjects = cache(async () => {

    // ================= AUTHENTICATION =================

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


    // ================= LATEST MESSAGE =================

    const latestMessage = db
        .select({
            content: messages.content,
            createdAt: messages.createdAt
        })
        .from(messages)
        .where(
            eq(messages.projectId, projects.id)
        )
        .orderBy(
            desc(messages.createdAt),
            desc(messages.id)
        )
        .limit(1)
        .as("latest_message");


    // ================= FETCH PROJECTS =================

    const myProjects = await db
        .select({

            // Project information

            id: projects.id,
            name: projects.name,
            description: projects.description,
            repoLink: projects.repoLink,
            createdBy: projects.createdBy,
            createdAt: projects.createdAt,

            // Membership information

            role: projectMembers.role,
            memberCount: memberCounts.memberCount,

            // Latest message information

            lastMessage: latestMessage.content,
            lastMessageAt: latestMessage.createdAt

        })
        .from(projects)

        // Current user membership

        .innerJoin(
            projectMembers,
            eq(projects.id, projectMembers.projectId)
        )

        // Member count

        .innerJoin(
            memberCounts,
            eq(projects.id, memberCounts.projectId)
        )

        // Latest project message

        .leftJoinLateral(
            latestMessage,
            sql`true`
        )

        // Only current user's projects

        .where(
            eq(projectMembers.userId, currentUser.id)
        )

        .orderBy(
            desc(projects.createdAt)
        );

    return myProjects;
});


// ================= GET PROJECT MEMBERS =================

export const getProjectMembers = cache(async (projectId: string) => {

    // ================= AUTHENTICATION =================

    const currentUser = await getCurrentUser();

    if (!currentUser) {
        throw new Error("Unauthorized");
    }


    // ================= AUTHORIZATION =================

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


    // ================= FETCH PROJECT MEMBERS =================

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