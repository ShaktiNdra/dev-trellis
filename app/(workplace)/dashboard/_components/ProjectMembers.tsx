"use client";

import { useState, useEffect } from "react";

import {
    Crown,
    Shield,
    MoreHorizontal,
    Loader2,
    Users,
    AlertCircle
} from "lucide-react";

import type { ProjectMember } from "@/types/project";


// ================= PROPS =================

interface ProjectMembersProps {
    projectId: string;
}


// ================= COMPONENT =================

export default function ProjectMembers({
    projectId
}: ProjectMembersProps) {

    const [members, setMembers] = useState<ProjectMember[]>([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);


    // ================= FETCH MEMBERS =================

    useEffect(() => {

        const controller = new AbortController();

        const getMembers = async () => {

            setLoading(true);
            setError("");

            try {

                const response = await fetch(
                    `/api/project/${projectId}/members`,
                    {
                        method: "GET",
                        signal: controller.signal
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to fetch members"
                    );
                }

                if (!controller.signal.aborted) {
                    setMembers(data.members);
                }

            } catch (error) {

                if (controller.signal.aborted) return;

                setError(
                    error instanceof Error
                        ? error.message
                        : "Something went wrong"
                );

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            }
        };

        getMembers();

        return () => controller.abort();

    }, [projectId]);


    // ================= LOADING STATE =================

    if (loading) {
        return (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-background">

                <Loader2
                    size={26}
                    className="animate-spin text-primary"
                />

                <p className="text-sm text-muted">
                    Loading project members...
                </p>

            </div>
        );
    }


    // ================= ERROR STATE =================

    if (error) {
        return (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-background p-6">

                <AlertCircle
                    size={28}
                    className="text-red-400"
                />

                <p className="text-sm text-red-400">
                    {error}
                </p>

            </div>
        );
    }


    // ================= EMPTY STATE =================

    if (members.length === 0) {
        return (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-background">

                <Users
                    size={32}
                    className="text-muted"
                />

                <p className="text-sm text-muted">
                    No project members found
                </p>

            </div>
        );
    }


    // ================= GROUP MEMBERS =================

    const groups = [
        {
            title: "Owner",
            members: members.filter(
                member => member.role === "owner"
            )
        },
        {
            title: "Administrators",
            members: members.filter(
                member => member.role === "admin"
            )
        },
        {
            title: "Members",
            members: members.filter(
                member => member.role === "member"
            )
        }
    ];


    // ================= UI =================

    return (
        <div className="flex-1 overflow-y-auto bg-background p-4 md:p-6">

            <div className="space-y-7">

                {groups.map((group) => {

                    if (group.members.length === 0) {
                        return null;
                    }

                    return (

                        <section key={group.title}>

                            {/* GROUP HEADER */}

                            <div className="mb-3 flex items-center gap-4">

                                <h3 className="shrink-0 text-xs font-medium uppercase tracking-wider text-muted">

                                    {group.title} · {group.members.length}

                                </h3>

                                <div className="h-px flex-1 bg-border" />

                            </div>


                            {/* MEMBERS */}

                            <div className="space-y-1">

                                {group.members.map((member) => (

                                    <div
                                        key={member.id}
                                        className="group flex items-center justify-between gap-4 rounded-lg px-3 py-3 transition-colors hover:bg-surface"
                                    >

                                        {/* MEMBER INFORMATION */}

                                        <div className="flex min-w-0 items-center gap-3">

                                            {/* AVATAR */}

                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-hover text-sm font-medium text-foreground">

                                                {member.name
                                                    ?.slice(0, 2)
                                                    .toUpperCase() || "U"}

                                            </div>


                                            {/* NAME AND EMAIL */}

                                            <div className="min-w-0">

                                                <div className="flex items-center gap-2">

                                                    <h4 className="truncate text-sm font-medium text-foreground">

                                                        {member.name ?? "Unknown User"}

                                                    </h4>

                                                    {member.role === "owner" && (
                                                        <Crown
                                                            size={15}
                                                            className="shrink-0 text-primary"
                                                        />
                                                    )}

                                                    {member.role === "admin" && (
                                                        <Shield
                                                            size={15}
                                                            className="shrink-0 text-blue-400"
                                                        />
                                                    )}

                                                </div>

                                                <p className="mt-1 truncate text-xs text-muted">

                                                    {member.email}

                                                </p>

                                            </div>

                                        </div>


                                        {/* FUTURE MEMBER ACTIONS */}

                                        <button
                                            type="button"
                                            disabled
                                            title="Member actions coming soon"
                                            className="rounded-md p-2 text-muted disabled:cursor-default"
                                        >

                                            <MoreHorizontal size={19} />

                                        </button>

                                    </div>

                                ))}

                            </div>

                        </section>

                    );
                })}

            </div>

        </div>
    );
}