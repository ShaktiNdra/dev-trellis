import { NextRequest, NextResponse } from "next/server";

import { db } from "@/drizzle";

import {
    tasks,
    taskAssignments,
    projectMembers,
    notifications
} from "@/drizzle/schema";

import { auth } from "@/auth";
import { eq, and } from "drizzle-orm";
import z from "zod";


// ================= VALIDATION =================

const statusSchema = z.object({

    status: z.enum([
        "todo",
        "in_progress",
        "review",
        "completed"
    ])

});


// ================= UPDATE TASK STATUS =================

export async function PATCH(
    request: NextRequest,
    { params }: {
        params: Promise<{
            projectId: string;
            taskId: string;
        }>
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


        // ================= PATH PARAMETERS =================

        const { projectId, taskId } = await params;

        if (
            !z.uuid().safeParse(projectId).success ||
            !z.uuid().safeParse(taskId).success
        ) {

            return NextResponse.json(
                { message: "Invalid project or task ID" },
                { status: 400 }
            );

        }


        // ================= PROJECT MEMBERSHIP =================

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


        // ================= VERIFY TASK =================

        const [task] = await db
            .select()
            .from(tasks)
            .where(
                and(
                    eq(tasks.id, taskId),
                    eq(tasks.projectId, projectId)
                )
            )
            .limit(1);


        if (!task) {

            return NextResponse.json(
                { message: "Task not found" },
                { status: 404 }
            );

        }


        // ================= CHECK ASSIGNMENT =================

        const [assignment] = await db
            .select({
                userId: taskAssignments.userId
            })
            .from(taskAssignments)
            .where(
                and(
                    eq(taskAssignments.taskId, taskId),
                    eq(taskAssignments.userId, currentUserId)
                )
            )
            .limit(1);


        // ================= AUTHORIZATION =================

        const canUpdate =
            membership.role === "owner" ||
            membership.role === "admin" ||
            Boolean(assignment);


        if (!canUpdate) {

            return NextResponse.json(
                {
                    message: "You are not authorized to update this task"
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


        const validatedData = statusSchema.safeParse(body);

        if (!validatedData.success) {

            return NextResponse.json(
                { message: "Invalid task status" },
                { status: 400 }
            );

        }

        const { status } = validatedData.data;


        // ================= SAME STATUS =================

        if (task.status === status) {

            return NextResponse.json(
                {
                    message: "Task status is unchanged",
                    task
                },
                { status: 200 }
            );

        }


        // ================= DATABASE TRANSACTION =================

        const updatedTask = await db.transaction(async (tx) => {

            // Update task status

            const [updated] = await tx
                .update(tasks)
                .set({
                    status: status
                })
                .where(
                    and(
                        eq(tasks.id, taskId),
                        eq(tasks.projectId, projectId)
                    )
                )
                .returning();


            if (!updated) {
                throw new Error("Task no longer exists");
            }


            // Notify task creator

            if (
                task.createdBy &&
                task.createdBy !== currentUserId
            ) {

                await tx
                    .insert(notifications)
                    .values({
                        userId: task.createdBy,

                        type: "task_updated",

                        message: `Task "${task.title}" status changed to ${status.replaceAll("_", " ")}`
                    });

            }


            return updated;

        });


        // ================= SUCCESS RESPONSE =================

        return NextResponse.json(
            {
                message: "Task status updated successfully",
                task: updatedTask
            },
            { status: 200 }
        );


    } catch (error) {

        console.error("UPDATE TASK STATUS ERROR:", error);

        return NextResponse.json(
            { message: "Failed to update task status" },
            { status: 500 }
        );

    }

}