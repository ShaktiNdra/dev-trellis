
// ================= MESSAGE TYPES =================

export type MessageType =
    | "text"
    | "github_push"
    | "github_pull_request";


// ================= GITHUB COMMIT =================

export interface GitHubCommit {
    sha: string;
    message: string;
    url: string;
    author: string;
}


// ================= GITHUB PUSH METADATA =================

export interface GitHubPushMetadata {
    repository: string;
    actor: string;
    branch: string;
    commits: GitHubCommit[];
    compareUrl: string | null;
}


// ================= GITHUB PR ACTION =================

export type GitHubPullRequestAction =
    | "opened"
    | "closed"
    | "reopened"
    | "merged";


// ================= GITHUB PR METADATA =================

export interface GitHubPullRequestMetadata {
    repository: string;
    actor: string;
    number: number;
    title: string;
    action: GitHubPullRequestAction;
    merged: boolean;
    url: string;
    head: string;
    base: string;
}


// ================= BASE MESSAGE =================

export interface BaseMessage {
    id: string;
    projectId: string;
    senderId: string | null;
    senderName: string | null;
    senderImage: string | null;
    content: string;
    createdAt: string;
    externalEventId: string | null;
}


// ================= NORMAL MESSAGE =================

export interface TextMessage extends BaseMessage {
    type: "text";
    metadata: null;
}


// ================= GITHUB PUSH MESSAGE =================

export interface GitHubPushMessage extends BaseMessage {
    type: "github_push";
    metadata: GitHubPushMetadata;
}


// ================= GITHUB PULL REQUEST MESSAGE =================

export interface GitHubPullRequestMessage extends BaseMessage {
    type: "github_pull_request";
    metadata: GitHubPullRequestMetadata;
}


// ================= GITHUB MESSAGE =================

export type GitHubMessage =
    | GitHubPushMessage
    | GitHubPullRequestMessage;


// ================= FINAL MESSAGE =================

export type Message =
    | TextMessage
    | GitHubMessage;
