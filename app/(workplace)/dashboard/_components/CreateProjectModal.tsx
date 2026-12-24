"use client";

import {
    X,
    FolderPlus,
    Info,
    Link2,
    Loader2
} from "lucide-react";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";

interface CreateProjectModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CreateProjectModal({
    isOpen,
    onClose
}: CreateProjectModalProps) {

    const [error, setError] = useState("");
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [gitUrl, setGitUrl] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const router = useRouter();

    if (!isOpen) return null;


    // ================= RESET FORM =================

    const resetForm = () => {
        setName("");
        setDescription("");
        setGitUrl("");
        setError("");
    };


    // ================= CLOSE MODAL =================

    const handleClose = () => {

        if (isLoading) return;

        resetForm();
        onClose();

    };


    // ================= FORM SUBMISSION =================

    const handleSubmit = async (
        e: SubmitEvent<HTMLFormElement>
    ) => {

        e.preventDefault();

        if (isLoading) return;

        setError("");
        setIsLoading(true);

        try {

            const formData = new FormData(e.currentTarget);
            const data = Object.fromEntries(formData);

            const response = await fetch("/api/project", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok) {

                setError(
                    result.message || "Failed to create project"
                );

                return;
            }

            resetForm();
            onClose();
            router.refresh();

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );

        } finally {

            setIsLoading(false);

        }
    };


    // ================= INPUT STYLE =================

    const inputStyle = `
        w-full rounded-lg border border-border
        bg-background px-4 py-3 text-sm text-foreground
        placeholder:text-muted outline-none
        focus:border-primary transition-colors
        disabled:opacity-50 disabled:cursor-not-allowed
    `;


    // ================= MODAL =================

    return (
        <div
            className="fixed inset-0 z-50 flex items-center
                justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={handleClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-project-title"
                className="w-full max-w-lg max-h-[90vh]
                    overflow-y-auto rounded-2xl border
                    border-border bg-surface p-6 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >

                {/* Header */}

                <div className="flex items-start justify-between">

                    <div className="rounded-xl bg-primary-soft p-3">

                        <FolderPlus
                            size={24}
                            className="text-primary"
                        />

                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isLoading}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-muted
                            hover:bg-surface-hover hover:text-foreground
                            transition-colors cursor-pointer
                            disabled:opacity-50
                            disabled:cursor-not-allowed"
                    >
                        <X size={22} />
                    </button>

                </div>

                <h2
                    id="create-project-title"
                    className="mt-5 text-2xl font-semibold text-foreground"
                >
                    Create a project
                </h2>

                <p className="mt-1 text-sm text-muted">
                    Start building something great with your team.
                </p>


                {/* Form */}

                <form
                    className="mt-6 space-y-5"
                    onSubmit={handleSubmit}
                    aria-busy={isLoading}
                >

                    {/* Project Name */}

                    <div>

                        <label
                            htmlFor="project-name"
                            className="mb-2 block text-sm
                                font-medium text-foreground"
                        >
                            Project name

                            <span className="ml-1 text-danger">
                                *
                            </span>

                        </label>

                        <input
                            id="project-name"
                            type="text"
                            name="name"
                            placeholder="e.g. Dev Trellis"
                            required
                            minLength={2}
                            maxLength={30}
                            disabled={isLoading}
                            className={inputStyle}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />

                    </div>


                    {/* Description */}

                    <div>

                        <label
                            htmlFor="project-description"
                            className="mb-2 block text-sm
                                font-medium text-foreground"
                        >
                            Description

                            <span className="ml-2 text-xs text-muted">
                                Optional
                            </span>

                        </label>

                        <textarea
                            id="project-description"
                            name="description"
                            rows={4}
                            maxLength={200}
                            disabled={isLoading}
                            placeholder="Describe what your project is about..."
                            className={`${inputStyle} resize-none`}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />

                        <p className="mt-1 text-right text-xs text-muted">
                            {description.length}/200
                        </p>

                    </div>


                    {/* Repository Link */}

                    <div>

                        <label
                            htmlFor="repository-url"
                            className="mb-2 block text-sm
                                font-medium text-foreground"
                        >
                            Repository URL

                            <span className="ml-2 text-xs text-muted">
                                Optional
                            </span>

                        </label>

                        <div className="relative">

                            <Link2
                                size={18}
                                className="absolute left-4 top-1/2
                                    -translate-y-1/2 text-muted"
                            />

                            <input
                                id="repository-url"
                                type="url"
                                name="repoLink"
                                disabled={isLoading}
                                placeholder="https://github.com/username/repo"
                                className={`${inputStyle} pl-11`}
                                value={gitUrl}
                                onChange={(e) => setGitUrl(e.target.value)}
                            />

                        </div>

                    </div>


                    {/* Information */}

                    <div className="flex items-center gap-3
                        rounded-lg bg-primary-soft p-3">

                        <Info
                            size={18}
                            className="shrink-0 text-primary"
                        />

                        <p className="text-xs text-muted">
                            You will automatically become the
                            owner of this project.
                        </p>

                    </div>


                    {/* Error Message */}

                    {error && (

                        <div
                            role="alert"
                            className="rounded-lg border border-danger/20
                                bg-danger/10 p-3 text-sm text-danger"
                        >
                            {error}
                        </div>

                    )}


                    {/* Footer */}

                    <div className="flex items-center justify-end
                        gap-3 border-t border-border pt-5">

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isLoading}
                            className="rounded-lg border border-border
                                px-4 py-2.5 text-sm font-medium text-muted
                                hover:bg-surface-hover hover:text-foreground
                                transition-colors cursor-pointer
                                disabled:opacity-50
                                disabled:cursor-not-allowed"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex items-center justify-center gap-2
                                rounded-lg bg-primary px-4 py-2.5
                                text-sm font-semibold text-primary-foreground
                                hover:bg-primary-hover transition-colors
                                cursor-pointer disabled:opacity-60
                                disabled:cursor-not-allowed"
                        >

                            {isLoading ? (
                                <>
                                    <Loader2
                                        size={17}
                                        className="animate-spin"
                                    />

                                    Creating Project...
                                </>
                            ) : (
                                "Create Project"
                            )}

                        </button>

                    </div>

                </form>

            </div>
        </div>
    );
}