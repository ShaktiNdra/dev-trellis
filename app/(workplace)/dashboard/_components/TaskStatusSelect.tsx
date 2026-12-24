"use client";

import { useState } from "react";
import { Loader2, AlertCircle, Lock } from "lucide-react";
import type { TaskStatus } from "@/types/task";


// ================= PROPS =================

interface TaskStatusSelectProps {
    projectId: string;
    taskId: string;
    status: TaskStatus;
    canUpdate: boolean;
    onStatusUpdated: () => void;
}


// ================= STATUS CONFIGURATION =================

const statusConfig: Record<
    TaskStatus,
    {
        label: string;
        color: string;
        dot: string;
    }
> = {
    todo: {
        label: "To Do",
        color: "text-muted",
        dot: "bg-muted"
    },

    in_progress: {
        label: "In Progress",
        color: "text-primary",
        dot: "bg-primary"
    },

    review: {
        label: "In Review",
        color: "text-purple-400",
        dot: "bg-purple-400"
    },

    completed: {
        label: "Completed",
        color: "text-green-400",
        dot: "bg-green-400"
    }
};


// ================= COMPONENT =================

export default function TaskStatusSelect({
    projectId,
    taskId,
    status,
    canUpdate,
    onStatusUpdated
}: TaskStatusSelectProps) {

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const currentStatus = statusConfig[status];


    // ================= UPDATE STATUS =================

    async function handleStatusChange(newStatus: TaskStatus) {

        if (!canUpdate || loading || newStatus === status) {
            return;
        }

        setLoading(true);
        setError("");

        try {

            const response = await fetch(
                `/api/project/${projectId}/tasks/${taskId}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            );

            const contentType =
                response.headers.get("content-type");

            if (!contentType?.includes("application/json")) {

                setError(
                    `Unexpected server response (${response.status})`
                );

                return;
            }

            const data = await response.json();

            if (!response.ok) {

                setError(
                    data.message || "Failed to update status"
                );

                return;
            }

            onStatusUpdated();

        } catch (error) {

            console.error(error);
            setError("Something went wrong");

        } finally {

            setLoading(false);

        }
    }


    // ================= UI =================

    return (

        <div className="space-y-2">

            <p className="text-xs font-medium text-muted">
                Task Status
            </p>

            <div className="flex items-center gap-2">

                {/* Status Indicator */}

                <span
                    className={`w-2 h-2 rounded-full shrink-0 ${currentStatus.dot}`}
                />


                {/* Editable Status */}

                {canUpdate ? (

                    <select
                        aria-label="Task status"
                        value={status}
                        disabled={loading}
                        onChange={(e) =>
                            handleStatusChange(
                                e.target.value as TaskStatus
                            )
                        }
                        className={`
                            flex-1 min-w-0
                            bg-background
                            border border-border
                            rounded-lg
                            px-3 py-2
                            text-xs font-medium
                            outline-none
                            focus:border-primary
                            cursor-pointer
                            disabled:opacity-50
                            disabled:cursor-not-allowed
                            ${currentStatus.color}
                        `}
                    >

                        <option value="todo">
                            To Do
                        </option>

                        <option value="in_progress">
                            In Progress
                        </option>

                        <option value="review">
                            In Review
                        </option>

                        <option value="completed">
                            Completed
                        </option>

                    </select>

                ) : (

                    /* Read-only Status */

                    <div className="flex flex-1 items-center justify-between gap-2">

                        <span
                            className={`text-xs font-medium ${currentStatus.color}`}
                        >
                            {currentStatus.label}
                        </span>

                        <Lock
                            size={13}
                            className="text-muted"
                        />

                    </div>

                )}


                {/* Loading */}

                {loading && (

                    <Loader2
                        size={16}
                        className="animate-spin text-primary shrink-0"
                    />

                )}

            </div>


            {loading && (

                <p className="text-[11px] text-muted">
                    Updating task status...
                </p>

            )}


            {/* Error */}

            {error && (

                <div
                    role="alert"
                    className="flex items-center gap-2 text-red-400"
                >

                    <AlertCircle
                        size={14}
                        className="shrink-0"
                    />

                    <p className="text-xs">
                        {error}
                    </p>

                </div>

            )}

        </div>

    );
}