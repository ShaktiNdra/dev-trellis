// export interface Project {
//     id: string;
//     name: string;
//     description: string | null;
//     repoLink: string | null;
//     createdBy: string;
//     createdAt: Date;
// }

export interface Developer {
    id: string;
    name: string;
    initials: string;
    role: string;
    image:string | null;
}

export interface Message {
    id: string;
    sender: string;
    content: string;
    time: string;
    own: boolean;
}

export type Filter = "All" | "Projects" | "College";

export type ProjectTab =
    | "Chat"
    | "Tasks"
    | "GitHub"
    | "Members"
    | "Files";

export type Navigation =
    | "Messages"
    | "Projects"
    | "College"