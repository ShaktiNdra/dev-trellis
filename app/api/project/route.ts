import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/dal/user";
import { db } from "@/drizzle";
import { projects, projectMembers } from "@/drizzle/schema";
import { z } from "zod";

const projectSchema = z.object({

    name: z.string()
        .trim()
        .min(2, "Minimum 2 characters required")
        .max(30, "Maximum 30 characters allowed"),

    description: z.string()
        .trim()
        .max(200, "Maximum 200 characters allowed")
        .optional(),

    repoLink: z.url("Invalid repository URL")
        .refine(
            (url) => /^https?:\/\//i.test(url),
            "Only HTTP and HTTPS URLs are allowed"
        )
        .or(z.literal(""))
        .optional()

});

export async function POST(request: NextRequest) {

    try {

        // 1. Authentication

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

        // 2. Extract request body

        const body = await request.json();

        // 3. Validate data

        const result = projectSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: result.error.issues[0].message
                },
                { status: 400 }
            );
        }

        const { name, description, repoLink } = result.data;

        // 4. Database transaction

        const project = await db.transaction(async (tx) => {

            const [newProject] = await tx
                .insert(projects)
                .values({
                    name,
                    description: description || null,
                    repoLink: repoLink || null,
                    createdBy: user.id
                })
                .returning();

            await tx
                .insert(projectMembers)
                .values({
                    projectId: newProject.id,
                    userId: user.id,
                    role: "owner"
                });

            return newProject;
        });

        // 5. Return response

        return NextResponse.json(
            {
                success: true,
                message: "Project created successfully",
                project
            },
            { status: 201 }
        );

    } catch (error) {

        console.error("Create project error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to create project"
            },
            { status: 500 }
        );

    }
}