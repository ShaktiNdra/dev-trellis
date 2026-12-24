
import "server-only";

import { db } from "@/drizzle";

import {
    tasks,
    taskAssignments,
    projectMembers,
    users
} from "@/drizzle/schema";

import { eq, and, desc, inArray } from "drizzle-orm";

import { getCurrentUser } from "./user";

import { cache } from "react";

import type { Task } from "@/types/task";


// ================= GET PROJECT TASKS =================

export const getProjectTasks = cache(
    async (projectId: string): Promise<Task[]> => {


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


        // ================= GET TASKS =================

        const projectTasks = await db
            .select({
                task: tasks,

                createdBy: {
                    id: users.id,
                    name: users.name,
                    email: users.email,
                    image: users.image
                }
            })
            .from(tasks)
            .leftJoin(
                users,
                eq(tasks.createdBy, users.id)
            )
            .where(
                eq(tasks.projectId, projectId)
            )
            .orderBy(
                desc(tasks.createdAt)
            );


        // ================= EMPTY TASKS =================

        if (projectTasks.length === 0) {
            return [];
        }


        // ================= EXTRACT TASK IDS =================

        const taskIds = projectTasks.map(
            (item) => item.task.id
        );


        // ================= GET ASSIGNED MEMBERS =================

        const assignedMembers = await db
            .select({

                taskId: taskAssignments.taskId,

                id: users.id,

                name: users.name,

                email: users.email,

                image: users.image,

                role: projectMembers.role

            })
            .from(taskAssignments)

            .innerJoin(
                users,
                eq(taskAssignments.userId, users.id)
            )

            .innerJoin(
                projectMembers,
                and(
                    eq(projectMembers.userId, users.id),
                    eq(projectMembers.projectId, projectId)
                )
            )

            .where(
                inArray(taskAssignments.taskId, taskIds)
            );


        // ================= FORMAT TASKS =================

        const result: Task[] = projectTasks.map((item) => {

            const assignees = assignedMembers
                .filter(
                    (member) => member.taskId === item.task.id
                )
                .map((member) => ({

                    id: member.id,

                    name: member.name,

                    email: member.email,

                    image: member.image,

                    role: member.role

                }));


            return {

                ...item.task,

                createdBy: item.createdBy,

                createdAt: item.task.createdAt.toISOString(),

                dueDate: item.task.dueDate
                    ? item.task.dueDate.toISOString()
                    : null,

                assignees: assignees

            };

        });


        return result;

    }
);