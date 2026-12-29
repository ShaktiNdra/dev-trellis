
"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import {
    X,
    Trash2,
    AlertTriangle,
    AlertCircle,
    FolderGit2,
    Loader2,
    CheckCircle2
} from "lucide-react";


// ================= TYPES =================

interface Props {
    isOpen: boolean;
    onClose: () => void;
    projectId: string;
    projectName: string;
    onDeleted?: () => void;
}


// ================= COMPONENT =================

export default function DeleteProjectModal({
    isOpen,
    onClose,
    projectId,
    projectName,
    onDeleted
}: Props) {

    // ================= STATE =================

    const [confirmation, setConfirmation] =
        useState("");

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");


    // ================= VALIDATION =================

    const isConfirmed =
        confirmation === projectName;


    // ================= CLOSE MODAL =================

    const handleClose = () => {

        if (loading) return;

        setConfirmation("");

        setError("");

        onClose();

    };


    // ================= DELETE PROJECT =================

    const handleDelete = async (
        event: FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        if (loading || !isConfirmed) return;

        try {

            setLoading(true);

            setError("");


            const response = await fetch(
                `/api/project/${projectId}`,
                {
                    method: "DELETE"
                }
            );

            const contentType = response.headers.get("content-type");

            const result = contentType?.includes("application/json")
                ? await response.json()
                : null;


            // ================= DEBUG RESPONSE =================

            console.log("DELETE PROJECT RESPONSE:", {
                url: response.url,
                status: response.status,
                statusText: response.statusText,
                contentType,
                result
            });


            // ================= HANDLE ERROR =================

            if (!response.ok) {

                throw new Error(
                    result?.message ||
                    `Could not delete project. HTTP ${response.status}`
                );

            }


            // ================= RESET STATE =================

            setConfirmation("");

            setError("");


            // ================= CLOSE MODAL =================

            onClose();


            // ================= REFRESH PROJECTS =================

            onDeleted?.();

        } catch (error) {

            console.error(
                "DELETE PROJECT ERROR:",
                error
            );

            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );

        } finally {

            setLoading(false);

        }

    };


    // ================= CONDITIONAL RENDER =================

    if (!isOpen) return null;


    // ================= UI =================

    return (

        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={handleClose}
        >

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-project-title"
                onClick={(event) => event.stopPropagation()}
                className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-background shadow-2xl"
            >

                {/* ================= HEADER ================= */}

                <div className="flex items-start gap-3 border-b border-border p-5">

                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-400">

                        <Trash2 size={23} />

                    </div>

                    <div className="flex-1">

                        <h2
                            id="delete-project-title"
                            className="text-lg font-semibold text-foreground"
                        >

                            Delete Project

                        </h2>

                        <p className="mt-1 text-xs text-muted">

                            Permanently remove this project.

                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={loading}
                        aria-label="Close modal"
                        className="rounded-lg p-1.5 text-muted transition hover:bg-surface-hover hover:text-foreground disabled:opacity-50"
                    >

                        <X size={18} />

                    </button>

                </div>


                {/* ================= FORM ================= */}

                <form onSubmit={handleDelete}>

                    <div className="space-y-5 p-5">


                        {/* ================= PROJECT DETAILS ================= */}

                        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4">

                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">

                                <FolderGit2 size={21} />

                            </div>

                            <div className="min-w-0 flex-1">

                                <h3 className="truncate text-sm font-medium text-foreground">

                                    {projectName}

                                </h3>

                                <p className="mt-1 text-xs text-muted">

                                    Project workspace

                                </p>

                            </div>

                        </div>


                        {/* ================= WARNING ================= */}

                        <div className="space-y-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">

                            <div className="flex items-center gap-2 text-red-400">

                                <AlertTriangle
                                    size={18}
                                    className="shrink-0"
                                />

                                <h3 className="text-sm font-medium">

                                    This action cannot be undone.

                                </h3>

                            </div>

                            <p className="text-xs leading-relaxed text-muted">

                                Deleting this project will permanently
                                remove its associated project data.

                            </p>

                            <ul className="list-disc space-y-2 pl-4 text-xs text-muted">

                                <li>
                                    Project messages and GitHub activity
                                </li>

                                <li>
                                    Tasks and task assignments
                                </li>

                                <li>
                                    Project memberships
                                </li>

                                <li>
                                    GitHub integration
                                </li>

                            </ul>

                            <p className="border-t border-red-500/10 pt-3 text-xs leading-relaxed text-muted">

                                The actual GitHub repository will not
                                be deleted.

                            </p>

                        </div>


                        {/* ================= CONFIRMATION ================= */}

                        <div className="space-y-3">

                            <label
                                htmlFor="delete-project-confirmation"
                                className="block text-sm leading-relaxed text-muted"
                            >

                                Type{" "}

                                <span className="break-all font-semibold text-foreground">

                                    {projectName}

                                </span>

                                {" "}to confirm deletion.

                            </label>

                            <div className={`flex items-center gap-2 rounded-lg border bg-surface px-3 transition ${isConfirmed
                                    ? "border-green-500/50"
                                    : "border-border focus-within:border-red-400"
                                }`}>

                                <input
                                    id="delete-project-confirmation"
                                    type="text"
                                    value={confirmation}
                                    onChange={(event) => {

                                        setConfirmation(
                                            event.target.value
                                        );

                                        setError("");

                                    }}
                                    placeholder="Enter project name"
                                    autoComplete="off"
                                    spellCheck={false}
                                    disabled={loading}
                                    required
                                    className="min-w-0 flex-1 bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-muted"
                                />

                                {isConfirmed && (

                                    <CheckCircle2
                                        size={18}
                                        className="shrink-0 text-green-400"
                                    />

                                )}

                            </div>

                        </div>


                        {/* ================= ERROR ================= */}

                        {error && (

                            <div
                                role="alert"
                                className="flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400"
                            >

                                <AlertCircle
                                    size={16}
                                    className="mt-0.5 shrink-0"
                                />

                                {error}

                            </div>

                        )}

                    </div>


                    {/* ================= FOOTER ================= */}

                    <div className="flex justify-end gap-3 border-t border-border p-5">

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={loading}
                            className="rounded-lg border border-border px-4 py-2.5 text-sm text-muted transition hover:bg-surface-hover hover:text-foreground disabled:opacity-50"
                        >

                            Cancel

                        </button>

                        <button
                            type="submit"
                            disabled={!isConfirmed || loading}
                            className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >

                            {loading ? (

                                <>

                                    <Loader2
                                        size={16}
                                        className="animate-spin"
                                    />

                                    Deleting...

                                </>

                            ) : (

                                <>

                                    <Trash2 size={16} />

                                    Delete Project

                                </>

                            )}

                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

}
