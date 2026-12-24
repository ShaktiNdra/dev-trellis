export interface Message {
    id: string;
    projectId: string;
    senderId: string | null;
    senderName: string | null;
    senderImage: string | null;
    content: string;
    createdAt: string;
}