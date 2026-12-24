"use client";

import { useState, useEffect } from "react";
import type { SubmitEvent } from "react";

import {
    X,
    Plus,
    ClipboardPlus,
    Users,
    Info,
    Loader2,
    AlertCircle
} from "lucide-react";

import type { ProjectMember } from "@/types/project";
import MemberAvatar from "./MemberAvatar";


// ================= PROPS =================

interface AddTaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    projectId: string;
    onTaskCreated: () => void;
}


// ================= COMPONENT =================

export default function AddTaskModal({
    isOpen,
    onClose,
    projectId,
    onTaskCreated
}: AddTaskModalProps) {

    // ================= STATES =================

    const [members, setMembers] = useState<ProjectMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");


    // ================= FETCH MEMBERS =================

    useEffect(() => {

        if (!isOpen) {
            return;
        }

        setSubmitError("");
        const controller = new AbortController();

        async function getMembers() {

            setLoading(true);
            setError("");
            setMembers([]);

            try {

                const response = await fetch(
                    `/api/project/${projectId}/members`,
                    {
                        method: "GET",
                        signal: controller.signal
                    }
                );

                const data = await response.json();

                if (controller.signal.aborted) {
                    return;
                }

                if (!response.ok) {
                    setError(
                        data.message || "Failed to fetch members"
                    );
                    return;
                }

                setMembers(data.members);

            } catch (error) {

                if (!controller.signal.aborted) {

                    console.error(error);
                    setError("Failed to fetch project members");

                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            }
        }

        getMembers();

        return function cleanup() {
            controller.abort();
        };

    }, [projectId, isOpen]);


    // ================= MODAL VISIBILITY =================

    if (!isOpen) {
        return null;
    }


    // ================= INPUT STYLE =================

    const inputStyle = `
        w-full bg-background border border-border
        rounded-lg px-3 py-2.5 text-sm
        outline-none focus:border-primary
        placeholder:text-muted
    `;


    // ================= CREATE TASK =================

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        if (submitting || loading || error) {
            return;
        }

        setSubmitting(true);
        setSubmitError("");

        try {
            const formData = new FormData(e.currentTarget);

            const data = {
                title: formData.get("title"),
                description: formData.get("description"),
                priority: formData.get("priority"),
                dueDate: formData.get("dueDate"),
                assigneeIds: formData.getAll("assigneeIds")
            };

            const response = await fetch(
                `/api/project/${projectId}/tasks`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(data)
                }
            );

            const contentType = response.headers.get("content-type");

            if (!contentType?.includes("application/json")) {

                setSubmitError(
                    `Unexpected server response (${response.status})`
                );

                return;
            }

            const result = await response.json();

            if (!response.ok) {

                setSubmitError(
                    result.message || "Failed to create task"
                );

                return;
            }

            onTaskCreated();
            onClose();

        } catch (error) {
            console.error(error);
            setSubmitError("Something went wrong");
        } finally {
            setSubmitting(false);
        }
    }


    // ================= UI =================




    return (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">

            <form
                onSubmit={handleSubmit}
                role="dialog"
                aria-modal="true"
                aria-labelledby="add-task-title"
                className="w-full max-w-lg max-h-[90dvh] flex flex-col bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden"
            >

                {/* ================= HEADER ================= */}

                <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-border">

                    <div className="flex items-center gap-3">

                        <div className="w-11 h-11 rounded-xl bg-primary-soft text-primary flex items-center justify-center">

                            <ClipboardPlus size={23} />

                        </div>

                        <div>

                            <h2
                                id="add-task-title"
                                className="text-lg font-semibold"
                            >
                                Create Task
                            </h2>

                            <p className="text-xs text-muted mt-1">
                                Organize work and assign members.
                            </p>

                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        aria-label="Close modal"
                        className="p-2 rounded-lg text-muted hover:bg-surface-hover hover:text-foreground"
                    >
                        <X size={20} />
                    </button>

                </div>


                {/* ================= CONTENT ================= */}

                <div className="overflow-y-auto min-h-0 px-6 py-5 space-y-5">


                    {/* Task Title */}

                    <div className="space-y-2">

                        <label
                            htmlFor="task-title"
                            className="text-sm font-medium"
                        >
                            Task Title
                            <span className="text-red-400"> *</span>
                        </label>

                        <input
                            id="task-title"
                            type="text"
                            name="title"
                            required
                            placeholder="Enter task title"
                            className={inputStyle}
                        />

                    </div>


                    {/* Description */}

                    <div className="space-y-2">

                        <label
                            htmlFor="task-description"
                            className="text-sm font-medium"
                        >
                            Description
                        </label>

                        <textarea
                            id="task-description"
                            name="description"
                            placeholder="Describe the task requirements..."
                            rows={4}
                            className={`${inputStyle} resize-none`}
                        />

                    </div>


                    {/* Priority and Due Date */}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">


                        {/* Priority */}

                        <div className="space-y-2">

                            <label
                                htmlFor="task-priority"
                                className="text-sm font-medium"
                            >
                                Priority
                            </label>

                            <select
                                id="task-priority"
                                name="priority"
                                defaultValue="medium"
                                className={inputStyle}
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>

                        </div>


                        {/* Due Date */}

                        <div className="space-y-2">

                            <label
                                htmlFor="task-due-date"
                                className="text-sm font-medium"
                            >
                                Due Date
                            </label>

                            <input
                                id="task-due-date"
                                type="date"
                                name="dueDate"
                                className={`${inputStyle} scheme-dark`}
                            />

                        </div>

                    </div>


                    {/* ================= ASSIGN MEMBERS ================= */}

                    <div className="space-y-3">

                        <div className="flex items-center gap-2">

                            <Users
                                size={16}
                                className="text-muted"
                            />

                            <h3 className="text-sm font-medium">
                                Assign Members
                            </h3>

                        </div>

                        <div className="border border-border rounded-lg max-h-48 overflow-y-auto">


                            {/* Loading State */}

                            {loading && (

                                <div className="flex items-center justify-center gap-2 p-5">

                                    <Loader2
                                        size={18}
                                        className="animate-spin text-primary"
                                    />

                                    <p className="text-sm text-muted">
                                        Loading members...
                                    </p>

                                </div>

                            )}


                            {/* Error State */}

                            {!loading && error && (

                                <div className="flex items-center justify-center gap-2 p-4">

                                    <AlertCircle
                                        size={18}
                                        className="text-red-400 shrink-0"
                                    />

                                    <p className="text-sm text-red-400">
                                        {error}
                                    </p>

                                </div>

                            )}


                            {/* Empty State */}

                            {!loading && !error && members.length === 0 && (

                                <p className="p-4 text-sm text-muted text-center">
                                    No project members found.
                                </p>

                            )}


                            {/* Display Project Members */}

                            {!loading && !error && members.map((member) => (

                                <label
                                    key={member.id}
                                    className="flex items-center gap-3 p-3 border-b border-border last:border-b-0 hover:bg-surface-hover cursor-pointer transition-colors"
                                >

                                    {/* Avatar */}
                                    <MemberAvatar
                                        key={member.image}
                                        name={member.name}
                                        image={member.image}
                                    />


                                    {/* Member Details */}

                                    <div className="flex-1 min-w-0">

                                        <p className="text-sm font-medium truncate">
                                            {member.name || "Developer"}
                                        </p>

                                        <p className="text-xs text-muted truncate">
                                            {member.email}
                                        </p>

                                    </div>


                                    {/* Member Role */}

                                    <span className="text-xs text-muted capitalize">
                                        {member.role}
                                    </span>


                                    {/* Member Selection */}

                                    <input
                                        type="checkbox"
                                        name="assigneeIds"
                                        value={member.id}
                                        className="w-4 h-4 accent-primary cursor-pointer shrink-0"
                                    />

                                </label>

                            ))}

                        </div>

                    </div>


                    {/* ================= INFORMATION ================= */}

                    <div className="flex items-start gap-2 bg-background rounded-lg p-3">

                        <Info
                            size={16}
                            className="text-muted shrink-0 mt-0.5"
                        />

                        <p className="text-xs text-muted leading-relaxed">
                            New tasks will initially have To Do status.
                            You can assign multiple project members.
                        </p>

                    </div>

                </div>


                {submitError && (
                    <div role="alert" className="flex items-center gap-2 px-6 py-3 text-red-400">
                        <AlertCircle size={18} />
                        <p className="text-sm">{submitError}</p>
                    </div>
                )}

                {/* ================= FOOTER ================= */}

                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border">

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="px-4 py-2.5 rounded-lg border border-border text-sm hover:bg-surface-hover"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={loading || submitting || Boolean(error)}
                        className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {submitting ? (
                            <>
                                <Loader2 size={16} className="animate-spin" />
                                Creating Task...
                            </>
                        ) : (
                            <>
                                <Plus size={16} />
                                Create Task
                            </>
                        )}
                    </button>

                </div>

            </form>

        </div>

    );
}