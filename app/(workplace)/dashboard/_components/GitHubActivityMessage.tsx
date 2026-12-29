
"use client";

import { FaGithub } from "react-icons/fa";

import {
    GitCommit,
    GitBranch,
    GitPullRequest,
    GitPullRequestClosed,
    GitMerge,
    ArrowRight,
    ExternalLink
} from "lucide-react";

import type { GitHubMessage } from "@/types/message";


// ================= PROPS =================

interface Props {
    message: GitHubMessage;
}


// ================= SAFE GITHUB URL =================

function getSafeGitHubUrl(value: string | null) {

    if (!value) return null;

    try {

        const url = new URL(value);

        if (
            url.protocol === "https:" &&
            url.hostname === "github.com" &&
            !url.username &&
            !url.password
        ) {
            return url.href;
        }

        return null;

    } catch {

        return null;

    }
}


// ================= COMPONENT =================

export default function GitHubActivityMessage({
    message
}: Props) {

    // ================= FORMAT TIME =================

    const time = new Date(message.createdAt)
        .toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });


    // ================= UI =================

    return (

        <div className="flex items-start gap-3">


            {/* ================= GITHUB AVATAR ================= */}

            <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-primary">

                <FaGithub size={20} />

            </div>


            {/* ================= MESSAGE CONTAINER ================= */}

            <div className="min-w-0 w-full max-w-lg space-y-2">


                {/* ================= MESSAGE HEADER ================= */}

                <div className="flex flex-wrap items-center gap-2">

                    <span className="text-xs font-semibold text-primary">

                        GitHub

                    </span>

                    <span className="rounded border border-border bg-primary-soft px-1.5 py-0.5 text-[9px] font-medium text-muted">

                        BOT

                    </span>

                    <span className="text-[10px] text-muted">

                        {time}

                    </span>

                </div>


                {/* ================= PUSH EVENT ================= */}

                {message.type === "github_push" && (

                    <div className="overflow-hidden rounded-xl border border-border bg-surface">


                        {/* Push Header */}

                        <div className="space-y-3 p-4">

                            <div className="flex items-start gap-2">

                                <GitCommit
                                    size={20}
                                    className="mt-0.5 shrink-0 text-green-400"
                                />

                                <h3 className="wrap-break-word text-sm font-semibold text-foreground">

                                    {message.metadata.actor} pushed{" "}

                                    {message.metadata.commits.length}{" "}

                                    {message.metadata.commits.length === 1
                                        ? "commit"
                                        : "commits"}

                                </h3>

                            </div>


                            {/* Repository and Branch */}

                            <div className="flex flex-wrap items-center justify-between gap-2">

                                <span className="break-all text-xs text-muted">

                                    {message.metadata.repository}

                                </span>

                                <span className="flex max-w-full items-center gap-1.5 rounded-md border border-border bg-primary-soft px-2 py-1 text-xs text-primary">

                                    <GitBranch
                                        size={13}
                                        className="shrink-0"
                                    />

                                    <span className="truncate">
                                        {message.metadata.branch}
                                    </span>

                                </span>

                            </div>

                        </div>


                        {/* ================= COMMITS ================= */}

                        <div className="divide-y divide-border border-t border-border">

                            {message.metadata.commits
                                .slice(0, 5)
                                .map((commit) => {

                                    const commitUrl =
                                        getSafeGitHubUrl(commit.url);

                                    return (

                                        <div
                                            key={commit.sha}
                                            className="flex items-start gap-3 px-4 py-3"
                                        >

                                            {/* Commit SHA */}

                                            {commitUrl ? (

                                                <a
                                                    href={commitUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="shrink-0 font-mono text-xs text-blue-400 hover:underline"
                                                >

                                                    {commit.sha.slice(0, 7)}

                                                </a>

                                            ) : (

                                                <span className="shrink-0 font-mono text-xs text-muted">

                                                    {commit.sha.slice(0, 7)}

                                                </span>

                                            )}


                                            {/* Commit Information */}

                                            <div className="min-w-0 flex-1">

                                                <p className="whitespace-pre-wrap wrap-break-word text-xs leading-relaxed text-foreground">

                                                    {commit.message}

                                                </p>

                                                <p className="mt-1 text-[10px] text-muted">

                                                    {commit.author}

                                                </p>

                                            </div>

                                        </div>

                                    );

                                })}

                        </div>


                        {/* Remaining Commits */}

                        {message.metadata.commits.length > 5 && (

                            <div className="border-t border-border px-4 py-2 text-xs text-muted">

                                +{message.metadata.commits.length - 5} more commits

                            </div>

                        )}


                        {/* ================= PUSH FOOTER ================= */}

                        {getSafeGitHubUrl(message.metadata.compareUrl) && (

                            <div className="border-t border-border px-4 py-3">

                                <a
                                    href={getSafeGitHubUrl(
                                        message.metadata.compareUrl
                                    )!}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-xs text-muted transition hover:text-primary"
                                >

                                    View changes on GitHub

                                    <ExternalLink size={12} />

                                </a>

                            </div>

                        )}

                    </div>

                )}


                {/* ================= PULL REQUEST EVENT ================= */}

                {message.type === "github_pull_request" && (

                    <div className="overflow-hidden rounded-xl border border-border bg-surface">

                        <div className="space-y-4 p-4">


                            {/* Pull Request Header */}

                            <div className="flex items-start gap-2">

                                {message.metadata.action === "merged" ? (

                                    <GitMerge
                                        size={20}
                                        className="shrink-0 text-violet-400"
                                    />

                                ) : message.metadata.action === "closed" ? (

                                    <GitPullRequestClosed
                                        size={20}
                                        className="shrink-0 text-red-400"
                                    />

                                ) : (

                                    <GitPullRequest
                                        size={20}
                                        className="shrink-0 text-green-400"
                                    />

                                )}

                                <h3 className="text-sm font-semibold text-foreground">

                                    Pull request #{message.metadata.number}{" "}

                                    {message.metadata.action}

                                </h3>

                            </div>


                            {/* Repository */}

                            <p className="break-all text-xs text-muted">

                                {message.metadata.repository}

                            </p>


                            {/* Pull Request Title */}

                            <p className="wrap-break-word text-sm font-medium text-foreground">

                                {message.metadata.title}

                            </p>


                            {/* ================= BRANCHES ================= */}

                            <div className="flex flex-wrap items-center gap-2">

                                <span className="max-w-full break-all rounded-md border border-border bg-primary-soft px-2 py-1 font-mono text-[11px] text-primary">

                                    {message.metadata.head}

                                </span>

                                <ArrowRight
                                    size={14}
                                    className="shrink-0 text-muted"
                                />

                                <span className="max-w-full break-all rounded-md border border-border bg-primary-soft px-2 py-1 font-mono text-[11px] text-primary">

                                    {message.metadata.base}

                                </span>

                            </div>


                            {/* ================= ACTOR ================= */}

                            <p className="text-xs text-muted">

                                {message.metadata.action
                                    .charAt(0)
                                    .toUpperCase() +
                                    message.metadata.action.slice(1)}

                                {" by "}

                                <span className="font-medium text-foreground">

                                    {message.metadata.actor}

                                </span>

                            </p>

                        </div>


                        {/* ================= PR FOOTER ================= */}

                        {getSafeGitHubUrl(message.metadata.url) && (

                            <div className="border-t border-border px-4 py-3">

                                <a
                                    href={getSafeGitHubUrl(
                                        message.metadata.url
                                    )!}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-xs text-muted transition hover:text-primary"
                                >

                                    View pull request

                                    <ExternalLink size={12} />

                                </a>

                            </div>

                        )}

                    </div>

                )}

            </div>

        </div>

    );
}
