import type {
    projects,
    projectRoleEnum
} from "@/drizzle/schema";


// ================= PROJECT ROLE =================

export type ProjectRole =
    typeof projectRoleEnum.enumValues[number];


// ================= DATABASE TYPE =================

export type MyProject = typeof projects.$inferSelect & {
    role: ProjectRole;
    memberCount: number;
    lastMessage: string | null;
    lastMessageAt: Date | null;
};

// ================= FRONTEND TYPE =================

export interface Project extends MyProject {
    initials: string;
    message: string;
    time: string;
    unread: number;
    members: number;
}



// ================= PROJECT MEMBER =================

export interface ProjectMember {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
    role: ProjectRole;
}