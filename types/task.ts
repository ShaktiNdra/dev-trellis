import type {
    tasks,
    taskStatusEnum,
    taskPriorityEnum
} from "@/drizzle/schema";

import type { ProjectMember } from "./project";


// ================= ENUM TYPES =================

export type TaskStatus =
    typeof taskStatusEnum.enumValues[number];

export type TaskPriority =
    typeof taskPriorityEnum.enumValues[number];


// ================= DATABASE TYPE =================

export type TaskRecord = typeof tasks.$inferSelect;


// ================= TASK USER =================

export interface TaskUser {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
}


// ================= FRONTEND TASK =================

export interface Task extends Omit<
    TaskRecord,
    "createdBy" | "createdAt" | "dueDate"
> {
    createdBy: TaskUser | null;
    assignees: ProjectMember[];
    createdAt: string;
    dueDate: string | null;
}


// ================= CREATE TASK REQUEST =================

export interface CreateTaskRequest {
    title: string;
    description?: string;
    priority: TaskPriority;
    dueDate?: string;
    assigneeIds: string[];
}