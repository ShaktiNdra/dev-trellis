
"use client";

import {
    ArrowLeft,
    UserPlus,
    Trash2
} from "lucide-react";

import { FaGithub } from "react-icons/fa";

import type { Developer } from "@/types";
import type { Project } from "@/types/project";

import { useState } from "react";
import { useRouter } from "next/navigation";

import AddMemberModal from "./AddMemberModal";
import AddRepoModal from "./AddRepoModal";
import DeleteProjectModal from "./DeleteProjectModal";


// ================= PROPS =================

interface Props {
    selected: Project;
    onBack: () => void;
    developers: Developer[];
    onProjectDeleted?: (projectId: string) => void;
}


// ================= COMPONENT =================

export default function ChatHeader({
    selected,
    onBack,
    developers,
    onProjectDeleted
}: Props) {

    const router = useRouter();


    // ================= STATE =================

    const [isAddMemberOpen, setIsAddMemberOpen] =
        useState(false);

    const [isAddRepoOpen, setIsAddRepoOpen] =
        useState(false);

    const [isDeleteProjectOpen, setIsDeleteProjectOpen] =
        useState(false);


    // ================= PROJECT DELETED =================

    const handleProjectDeleted = () => {

        setIsDeleteProjectOpen(false);

        onProjectDeleted?.(selected.id);

        onBack();

        router.refresh();

    };


    // ================= UI =================

    return (
        <>

            {/* ================= ADD MEMBER MODAL ================= */}

            <AddMemberModal
                key={`member-${selected.id}`}
                isOpen={isAddMemberOpen}
                onClose={() => setIsAddMemberOpen(false)}
                projectId={selected.id}
                developers={developers}
            />


            {/* ================= ADD REPO MODAL ================= */}

            <AddRepoModal
                key={`repo-${selected.id}`}
                isOpen={isAddRepoOpen}
                onClose={() => setIsAddRepoOpen(false)}
                projectId={selected.id}
            />


            {/* ================= DELETE PROJECT MODAL ================= */}

            <DeleteProjectModal
                key={`delete-${selected.id}`}
                isOpen={isDeleteProjectOpen}
                onClose={() => setIsDeleteProjectOpen(false)}
                projectId={selected.id}
                projectName={selected.name}
                onDeleted={handleProjectDeleted}
            />


            {/* ================= PROJECT HEADER ================= */}

            <header className="flex shrink-0 items-center
                justify-between border-b border-border
                bg-surface px-5 py-4">

                <div className="flex min-w-0 items-center gap-3">


                    {/* ================= BACK BUTTON ================= */}

                    <button
                        type="button"
                        onClick={onBack}
                        aria-label="Back to conversations"
                        className="text-muted md:hidden"
                    >
                        <ArrowLeft size={21} />
                    </button>


                    {/* ================= PROJECT INFORMATION ================= */}

                    <div className="min-w-0">

                        <h2 className="truncate text-base font-semibold">

                            {selected.name}

                        </h2>

                        <p className="mt-1 truncate text-xs text-muted">

                            Project group · {selected.members} members

                        </p>

                    </div>

                </div>


                {/* ================= HEADER ACTIONS ================= */}

                <div className="flex shrink-0 items-center
                    gap-5 text-muted">


                    {/* ================= GITHUB REPOSITORY ================= */}

                    <button
                        type="button"
                        onClick={() => setIsAddRepoOpen(true)}
                        aria-label="Manage GitHub repository"
                        title="Manage GitHub repository"
                        className="transition-colors hover:text-primary"
                    >
                        <FaGithub size={22} />
                    </button>


                    {/* ================= ADD MEMBER ================= */}

                    <button
                        type="button"
                        onClick={() => setIsAddMemberOpen(true)}
                        aria-label="Add member"
                        title="Add member"
                        className="transition-colors hover:text-primary"
                    >
                        <UserPlus size={20} />
                    </button>


                    {/* ================= DELETE PROJECT ================= */}

                    <button
                        type="button"
                        onClick={() => setIsDeleteProjectOpen(true)}
                        aria-label="Delete project"
                        title="Delete project"
                        className="transition-colors hover:text-red-400"
                    >
                        <Trash2 size={20} />
                    </button>

                </div>

            </header>

        </>
    );

}
