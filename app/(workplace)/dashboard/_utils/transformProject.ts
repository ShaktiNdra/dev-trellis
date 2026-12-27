import type { Message } from "@/types/message";
import type { MyProject, Project } from "@/types/project";

import { getInitials } from "./getInitials";


export function transformProject(
    project: MyProject,
    messages: Record<string, Message[]>
): Project {

    // ================= LOCAL MESSAGES =================

    const projectMessages = messages[project.id] ?? [];

    const latestMessage =
        projectMessages[projectMessages.length - 1];


    // ================= MESSAGE PREVIEW =================

    const useLocalMessage =
        latestMessage &&
        (
            !project.lastMessageAt ||
            new Date(latestMessage.createdAt).getTime() >=
            new Date(project.lastMessageAt).getTime()
        );

    const lastMessage = useLocalMessage
        ? latestMessage.content
        : project.lastMessage;

    const lastMessageAt = useLocalMessage
        ? latestMessage.createdAt
        : project.lastMessageAt;


    // ================= TRANSFORMATION =================

    return {
        ...project,

        initials: getInitials(project.name, "P"),

        message: lastMessage ?? "No messages yet",

        time: lastMessageAt
            ? new Date(lastMessageAt)
                .toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true
                })
            : "",

        unread: 0,

        members: project.memberCount
    };
}