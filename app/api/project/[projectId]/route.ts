
import { NextRequest, NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/dal/user";
import { db } from "@/drizzle";

import {
    projects,
    projectMembers
} from "@/drizzle/schema";

import { eq, and } from "drizzle-orm";
import { z } from "zod";


// ================= TYPES =================

interface Props {
    params: Promise<{
        projectId: string;
    }>;
}


// ================= VALIDATION =================

const projectIdSchema = z.string().uuid();


// ================= DELETE PROJECT =================

export async function DELETE(
    request: NextRequest,
    { params }: Props
) {

    try {

        // ================= AUTHENTICATION =================

        const user = await getCurrentUser();

        if (!user) {

            return NextResponse.json(
                {
                    success: false,
                    message: "Unauthorized"
                },
                { status: 401 }
            );

        }


        // ================= VALIDATE PROJECT ID =================

        const { projectId } = await params;

        const result =
            projectIdSchema.safeParse(projectId);

        if (!result.success) {

            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid project ID"
                },
                { status: 400 }
            );

        }


        // ================= DATABASE TRANSACTION =================

        const deletedProject = await db.transaction(
            async (tx) => {

                // ================= CHECK PROJECT =================

                const [project] = await tx
                    .select({
                        id: projects.id,
                        name: projects.name
                    })
                    .from(projects)
                    .where(
                        eq(projects.id, projectId)
                    )
                    .for("update")
                    .limit(1);

                if (!project) {

                    return {
                        status: "not_found" as const
                    };

                }


                // ================= CHECK OWNERSHIP =================

                const [membership] = await tx
                    .select({
                        role: projectMembers.role
                    })
                    .from(projectMembers)
                    .where(
                        and(
                            eq(
                                projectMembers.projectId,
                                projectId
                            ),
                            eq(
                                projectMembers.userId,
                                user.id
                            ),
                            eq(
                                projectMembers.role,
                                "owner"
                            )
                        )
                    )
                    .for("update")
                    .limit(1);

                if (!membership) {

                    return {
                        status: "forbidden" as const
                    };

                }


                // ================= DELETE PROJECT =================

                const [deleted] = await tx
                    .delete(projects)
                    .where(
                        eq(projects.id, projectId)
                    )
                    .returning({
                        id: projects.id,
                        name: projects.name
                    });

                if (!deleted) {

                    return {
                        status: "not_found" as const
                    };

                }

                return {
                    status: "deleted" as const,
                    project: deleted
                };

            }
        );


        // ================= PROJECT NOT FOUND =================

        if (deletedProject.status === "not_found") {

            return NextResponse.json(
                {
                    success: false,
                    message: "Project not found"
                },
                { status: 404 }
            );

        }


        // ================= FORBIDDEN =================

        if (deletedProject.status === "forbidden") {

            return NextResponse.json(
                {
                    success: false,
                    message: "Only the project owner can delete this project"
                },
                { status: 403 }
            );

        }


        // ================= SUCCESS RESPONSE =================

        return NextResponse.json(
            {
                success: true,
                message: "Project deleted successfully",
                project: deletedProject.project
            },
            { status: 200 }
        );

    } catch (error) {

        console.error(
            "DELETE PROJECT ERROR:",
            error
        );

        return NextResponse.json(
            {
                success: false,
                message: "Failed to delete project"
            },
            { status: 500 }
        );

    }

}
