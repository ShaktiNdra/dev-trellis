import { NextRequest, NextResponse } from "next/server";
import { db } from "@/drizzle";

import {
    tasks,
    taskAssignments,
    projectMembers,
    notifications
} from "@/drizzle/schema";

import { auth } from "@/auth";
import { eq, and, inArray } from "drizzle-orm";
import z from "zod";
import { getProjectTasks } from "@/lib/dal/task";


// ================= VALIDATION SCHEMA =================

const taskSchema = z.object({

    title: z.string()
        .trim()
        .min(3, "Minimum 3 characters required")
        .max(200, "Maximum 200 characters allowed"),

    description: z.string()
        .trim()
        .max(2000, "Description is too long")
        .optional(),

    priority: z.enum([
        "low",
        "medium",
        "high"
    ]).default("medium"),

    dueDate: z.union([
        z.iso.date(),
        z.literal("")
    ]).optional(),

    assigneeIds: z.array(z.uuid())
        .max(50, "Maximum 50 members allowed")

});


// ================= CREATE TASK =================

export async function POST(
    request: NextRequest,
    { params }: {
        params: Promise<{ projectId: string }>
    }
) {

    try {

        // ================= AUTHENTICATION =================

        const session = await auth();

        if (!session?.user?.id) {

            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );

        }

        const currentUserId = session.user.id;


        // ================= PATH PARAMETER =================

        const { projectId } = await params;

        const validProjectId = z.uuid().safeParse(projectId);

        if (!validProjectId.success) {

            return NextResponse.json(
                { message: "Invalid project ID" },
                { status: 400 }
            );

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
                    eq(projectMembers.userId, currentUserId)
                )
            )
            .limit(1);


        if (!membership) {

            return NextResponse.json(
                { message: "You are not a project member" },
                { status: 403 }
            );

        }


        if (
            membership.role !== "owner" &&
            membership.role !== "admin"
        ) {

            return NextResponse.json(
                {
                    message: "Only owners and admins can create tasks"
                },
                { status: 403 }
            );

        }


        // ================= REQUEST BODY =================

        let body: unknown;

        try {

            body = await request.json();

        } catch {

            return NextResponse.json(
                { message: "Invalid JSON request body" },
                { status: 400 }
            );

        }


        // ================= VALIDATION =================

        const validatedData = taskSchema.safeParse(body);

        if (!validatedData.success) {

            return NextResponse.json(
                {
                    message: validatedData.error.issues[0].message
                },
                { status: 400 }
            );

        }


        const {
            title,
            description,
            priority,
            dueDate,
            assigneeIds
        } = validatedData.data;


        // ================= REMOVE DUPLICATES =================

        const uniqueAssigneeIds = [...new Set(assigneeIds)];


        // ================= VERIFY ASSIGNEES =================

        if (uniqueAssigneeIds.length > 0) {

            const validMembers = await db
                .select({
                    userId: projectMembers.userId
                })
                .from(projectMembers)
                .where(
                    and(
                        eq(projectMembers.projectId, projectId),

                        inArray(
                            projectMembers.userId,
                            uniqueAssigneeIds
                        )
                    )
                );


            if (validMembers.length !== uniqueAssigneeIds.length) {

                return NextResponse.json(
                    {
                        message: "One or more assigned users are not project members"
                    },
                    { status: 400 }
                );

            }

        }


        // ================= DATABASE TRANSACTION =================

        const newTask = await db.transaction(async (tx) => {


            // ================= INSERT TASK =================

            const [createdTask] = await tx
                .insert(tasks)
                .values({

                    projectId: projectId,

                    title: title,

                    description: description || null,

                    priority: priority,

                    status: "todo",

                    dueDate: dueDate
                        ? new Date(dueDate)
                        : null,

                    createdBy: currentUserId

                })
                .returning();


            if (uniqueAssigneeIds.length > 0) {


                // ================= INSERT ASSIGNMENTS =================

                const assignments = uniqueAssigneeIds.map(
                    (userId) => ({
                        taskId: createdTask.id,
                        userId: userId
                    })
                );


                await tx
                    .insert(taskAssignments)
                    .values(assignments);


                // ================= INSERT NOTIFICATIONS =================

                const notificationData = uniqueAssigneeIds.map(
                    (userId) => ({

                        userId: userId,

                        type: "task_assigned" as const,

                        message: `You have been assigned a new task: ${createdTask.title}`

                    })
                );


                await tx
                    .insert(notifications)
                    .values(notificationData);

            }


            return createdTask;

        });


        // ================= SUCCESS RESPONSE =================

        return NextResponse.json(
            {
                message: "Task created successfully",
                task: newTask,
                assigneeIds: uniqueAssigneeIds
            },
            { status: 201 }
        );


    } catch (error) {

        console.error("CREATE TASK ERROR:", error);

        return NextResponse.json(
            {
                message: "Failed to create task"
            },
            { status: 500 }
        );

    }

}


// ================= GET PROJECT TASKS =================

export async function GET(
    request: NextRequest,
    { params }: {
        params: Promise<{ projectId: string }>
    }
) {

    try {

        // ================= PATH PARAMETER =================

        const { projectId } = await params;


        // ================= VALIDATION =================

        const validProjectId = z.uuid().safeParse(projectId);

        if (!validProjectId.success) {

            return NextResponse.json(
                { message: "Invalid project ID" },
                { status: 400 }
            );

        }


        // ================= FETCH PROJECT TASKS =================

        const tasks = await getProjectTasks(projectId);


        // ================= SUCCESS RESPONSE =================

        return NextResponse.json(
            { tasks },
            { status: 200 }
        );


    } catch (error) {

        if (error instanceof Error) {

            if (error.message === "Unauthorized") {

                return NextResponse.json(
                    { message: "Unauthorized" },
                    { status: 401 }
                );

            }

            if (error.message === "Forbidden") {

                return NextResponse.json(
                    { message: "Forbidden" },
                    { status: 403 }
                );

            }

        }

        console.error("GET TASKS ERROR:", error);

        return NextResponse.json(
            { message: "Failed to fetch project tasks" },
            { status: 500 }
        );

    }

}

