import { NextRequest, NextResponse } from "next/server";
import { db } from "@/drizzle";
import { projects, projectMembers, users } from "@/drizzle/schema";
import { auth } from "@/auth";
import { eq, and, inArray } from "drizzle-orm";
import z from "zod";
import { getProjectMembers } from "@/lib/dal/project";

const memberSchema = z.object({
    memberIds: z.array(z.uuid()).min(1).max(50)
});

export async function POST(
    request: NextRequest,
    { params }: {
        params: Promise<{ projectId: string }>
    }
) {
    try {

        // ================= AUTHENTICATION =================

        const session = await auth();

        const currentUserId = session?.user?.id;

        if (!currentUserId) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }


        // ================= PATH PARAMETER =================

        const { projectId } = await params;

        if (!z.uuid().safeParse(projectId).success) {
            return NextResponse.json(
                { message: "Invalid project ID" },
                { status: 400 }
            );
        }


        // ================= BODY VALIDATION =================

        const body = await request.json().catch(() => null);

        const validation = memberSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { message: "Invalid member IDs" },
                { status: 400 }
            );
        }

        const memberIds = [
            ...new Set(validation.data.memberIds)
        ].filter(id => id !== currentUserId);

        if (memberIds.length === 0) {
            return NextResponse.json(
                { message: "No valid members selected" },
                { status: 400 }
            );
        }


        // ================= FIND PROJECT =================

        const [project] = await db
            .select({
                createdBy: projects.createdBy
            })
            .from(projects)
            .where(eq(projects.id, projectId))
            .limit(1);

        if (!project) {
            return NextResponse.json(
                { message: "Project not found" },
                { status: 404 }
            );
        }


        // ================= AUTHORIZATION =================

        if (project.createdBy !== currentUserId) {
            return NextResponse.json(
                { message: "Only the owner can add members" },
                { status: 403 }
            );
        }


        // ================= OWNER'S COLLEGE =================

        const [owner] = await db
            .select({
                collegeId: users.collegeId
            })
            .from(users)
            .where(eq(users.id, currentUserId))
            .limit(1);

        if (!owner || owner.collegeId === null) {
            return NextResponse.json(
                { message: "College not found" },
                { status: 400 }
            );
        }


        // ================= VALIDATE DEVELOPERS =================

        const validMembers = await db
            .select({
                id: users.id
            })
            .from(users)
            .where(
                and(
                    inArray(users.id, memberIds),
                    eq(users.collegeId, owner.collegeId)
                )
            );

        if (validMembers.length !== memberIds.length) {
            return NextResponse.json(
                { message: "Invalid college developers" },
                { status: 400 }
            );
        }


        // ================= INSERT MEMBERS =================

        const addedMembers = await db
            .insert(projectMembers)
            .values(
                memberIds.map(userId => ({
                    projectId,
                    userId,
                    role: "member" as const
                }))
            )
            .onConflictDoNothing({
                target: [
                    projectMembers.projectId,
                    projectMembers.userId
                ]
            })
            .returning();


        // ================= SUCCESS RESPONSE =================

        return NextResponse.json(
            {
                message: addedMembers.length
                    ? "Members added successfully"
                    : "Selected developers are already members",

                addedCount: addedMembers.length,
                members: addedMembers
            },
            {
                status: addedMembers.length ? 201 : 200
            }
        );

    } catch (error) {

        console.error("ADD MEMBER ERROR:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}



// ================= GET PROJECT MEMBERS =================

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

        if (!z.uuid().safeParse(projectId).success) {
            return NextResponse.json(
                { message: "Invalid project ID" },
                { status: 400 }
            );
        }


        // ================= FETCH MEMBERS =================

        const members = await getProjectMembers(projectId);


        // ================= SUCCESS RESPONSE =================

        return NextResponse.json(
            { members },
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

        console.error("GET MEMBERS ERROR:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}