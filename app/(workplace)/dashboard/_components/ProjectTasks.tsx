"use client";

import { useState, useEffect } from "react";

import {
    Plus,
    ClipboardList,
    CalendarDays,
    UserRound,
    Clock3,
    Users,
    Loader2,
    AlertCircle
} from "lucide-react";

import type {
    Task,
    TaskPriority
} from "@/types/task";

import type {
    ProjectRole,
    ProjectMember
} from "@/types/project";

import AddTaskModal from "./AddTaskModal";
import MemberAvatar from "./MemberAvatar";
import TaskStatusSelect from "./TaskStatusSelect";

// ================= PROPS =================

interface ProjectTasksProps {
    projectId: string;
    role: ProjectRole;
    currentUserId: string;
}


const priorityStyles: Record<TaskPriority, string> = {
    low: "text-muted",
    medium: "text-primary",
    high: "text-red-400"
};


// ================= FORMAT DATE =================

function formatDate(date: string | null) {

    if (!date) {
        return "Not specified";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Invalid date";
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });

}


// ================= MAIN COMPONENT =================

export default function ProjectTasks({
    projectId,
    role,
    currentUserId
}: ProjectTasksProps) {


    // ================= STATES =================

    const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);

    const [tasks, setTasks] = useState<Task[]>([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [refresh, setRefresh] = useState(0);


    // ================= FETCH TASKS =================

    useEffect(() => {

        const controller = new AbortController();

        async function fetchTasks() {

            setLoading(true);
            setError("");
            setTasks([]);

            try {

                const response = await fetch(
                    `/api/project/${projectId}/tasks`,
                    {
                        method: "GET",
                        signal: controller.signal,
                        cache: "no-store"
                    }
                );


                const contentType =
                    response.headers.get("content-type");


                if (!contentType?.includes("application/json")) {

                    throw new Error(
                        `Unexpected server response (${response.status})`
                    );

                }


                const data = await response.json();


                if (controller.signal.aborted) {
                    return;
                }


                if (!response.ok) {

                    setError(
                        data.message || "Failed to fetch tasks"
                    );

                    return;

                }


                setTasks(data.tasks);


            } catch (error) {

                if (!controller.signal.aborted) {

                    console.error(error);

                    setError(
                        error instanceof Error
                            ? error.message
                            : "Failed to fetch project tasks"
                    );

                }

            } finally {

                if (!controller.signal.aborted) {

                    setLoading(false);

                }

            }

        }


        fetchTasks();


        return function cleanup() {

            controller.abort();

        };

    }, [projectId, refresh]);


    // ================= PERMISSIONS =================

    const canCreateTask =
        role === "owner" || role === "admin";


    // ================= TASK STATISTICS =================

    const completedTasks = tasks.filter(
        task => task.status === "completed"
    ).length;


    // ================= HANDLERS =================

    function handleAddTask() {

        if (!canCreateTask) {
            return;
        }

        setIsAddTaskOpen(true);

    }


    function handleTaskCreated() {

        setRefresh(previous => previous + 1);

    }


    // ================= UI =================

    return (

        <div className="flex-1 min-h-0 min-w-0 flex flex-col">


            {/* ================= HEADER ================= */}

            <div className="flex items-center justify-between gap-4 px-5 py-5 border-b border-border">

                <div>

                    <h2 className="text-xl font-semibold text-foreground">
                        Tasks
                    </h2>

                    <p className="text-xs text-muted mt-1">

                        {loading
                            ? "Loading tasks..."
                            : error
                                ? "Unable to load tasks"
                                : `${tasks.length} tasks`
                        }

                        {!loading && !error && tasks.length > 0 &&
                            ` · ${completedTasks} completed`
                        }

                    </p>

                </div>


                {canCreateTask && (

                    <button
                        type="button"
                        onClick={handleAddTask}
                        className="flex shrink-0 items-center gap-2 bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors"
                    >

                        <Plus size={17} />

                        Add Task

                    </button>

                )}

            </div>


            {/* ================= ADD TASK MODAL ================= */}

            {canCreateTask && (

                <AddTaskModal
                    isOpen={isAddTaskOpen}
                    onClose={() => setIsAddTaskOpen(false)}
                    projectId={projectId}
                    onTaskCreated={handleTaskCreated}
                />

            )}


            {/* ================= LOADING STATE ================= */}

            {loading ? (

                <div className="flex-1 flex flex-col items-center justify-center gap-3">

                    <Loader2
                        size={28}
                        className="animate-spin text-primary"
                    />

                    <p className="text-sm text-muted">
                        Loading project tasks...
                    </p>

                </div>


            ) : error ? (


                /* ================= ERROR STATE ================= */

                <div className="flex-1 flex flex-col items-center justify-center gap-3 p-5">

                    <AlertCircle
                        size={30}
                        className="text-red-400"
                    />

                    <p className="text-sm text-red-400">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            setRefresh(previous => previous + 1)
                        }
                        className="px-4 py-2 rounded-lg border border-border text-sm hover:bg-surface-hover"
                    >
                        Try Again
                    </button>

                </div>


            ) : tasks.length === 0 ? (


                /* ================= EMPTY STATE ================= */

                <EmptyTaskState
                    canCreateTask={canCreateTask}
                />


            ) : (


                /* ================= TASK GRID ================= */

                <div className="flex-1 min-h-0 overflow-y-auto p-5">

                    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4">

                        {tasks.map(task => (

                            <TaskCard
                                key={task.id}
                                task={task}
                                projectId={projectId}
                                role={role}
                                currentUserId={currentUserId}
                                onStatusUpdated={handleTaskCreated}
                            />

                        ))}

                    </div>

                </div>

            )}

        </div>

    );

}


// ================= EMPTY STATE =================

function EmptyTaskState({
    canCreateTask
}: {
    canCreateTask: boolean;
}) {

    return (

        <div className="flex-1 min-h-0 flex items-center justify-center p-6">

            <div className="flex flex-col items-center text-center max-w-xs">

                <div className="w-20 h-20 rounded-2xl bg-primary-soft flex items-center justify-center mb-5">

                    <ClipboardList
                        size={38}
                        strokeWidth={1.5}
                        className="text-primary"
                    />

                </div>


                <h3 className="text-lg font-semibold text-foreground">
                    No tasks yet
                </h3>


                <p className="text-sm text-muted leading-relaxed mt-2">

                    {canCreateTask
                        ? "Create your first task to start organizing your project's work."
                        : "No tasks have been created for this project yet."
                    }

                </p>

            </div>

        </div>

    );

}


// ================= TASK CARD =================

interface TaskCardProps {
    task: Task;
    projectId: string;
    role: ProjectRole;
    currentUserId: string;
    onStatusUpdated: () => void;
}

function TaskCard({
    task,
    projectId,
    role,
    currentUserId,
    onStatusUpdated
}: TaskCardProps) {

    const isAssigned = task.assignees.some(
        member => member.id === currentUserId
    );

    const canUpdateStatus =
        role === "owner" || role === "admin" || isAssigned;


    return (

        <div className="flex flex-col bg-surface border border-border rounded-xl p-4 hover:border-primary/40 transition-colors">


            {/* ================= TASK ID AND PRIORITY ================= */}

            <div className="flex items-center justify-between gap-2">

                <span className="text-xs text-muted">
                    Task #{task.id.slice(0, 8)}
                </span>

                <span className={`text-xs font-medium capitalize ${priorityStyles[task.priority]}`}>

                    {task.priority} priority

                </span>

            </div>


            {/* ================= TITLE AND DESCRIPTION ================= */}

            <div className="mt-4">

                <h3 className="text-base font-semibold text-foreground break-words">

                    {task.title}

                </h3>


                <p className="text-sm text-muted leading-relaxed mt-2 whitespace-pre-wrap break-words">

                    {task.description || "No description provided."}

                </p>

            </div>


            {/* ================= TASK STATUS ================= */}

            <div className="mt-4">
                <TaskStatusSelect
                    projectId={projectId}
                    taskId={task.id}
                    status={task.status}
                    canUpdate={canUpdateStatus}
                    onStatusUpdated={onStatusUpdated}
                />
            </div>


            {/* ================= ASSIGNED MEMBERS ================= */}

            <div className="flex-1 border-t border-border mt-4 pt-4">

                <div className="flex items-center gap-2 mb-3">

                    <Users
                        size={15}
                        className="text-muted"
                    />

                    <h4 className="text-xs font-medium text-muted">

                        Assigned Members ({task.assignees.length})

                    </h4>

                </div>


                <div className="space-y-3">

                    {task.assignees.map(member => (

                        <MemberInfo
                            key={member.id}
                            member={member}
                        />

                    ))}


                    {task.assignees.length === 0 && (

                        <p className="text-xs text-muted">

                            No members assigned

                        </p>

                    )}

                </div>

            </div>


            {/* ================= TASK METADATA ================= */}

            <div className="border-t border-border mt-4 pt-4 space-y-3">


                {/* Due Date */}

                <div className="flex items-center gap-3">

                    <CalendarDays
                        size={16}
                        className="text-muted shrink-0"
                    />

                    <div>

                        <p className="text-[11px] text-muted">
                            Due date
                        </p>

                        <p className="text-xs text-foreground mt-0.5">

                            {formatDate(task.dueDate)}

                        </p>

                    </div>

                </div>


                {/* Created By */}

                <div className="flex items-center gap-3">

                    <UserRound
                        size={16}
                        className="text-muted shrink-0"
                    />

                    <div className="min-w-0">

                        <p className="text-[11px] text-muted">
                            Created by
                        </p>

                        <p className="text-xs text-foreground mt-0.5 truncate">

                            {task.createdBy?.name ||
                                task.createdBy?.email ||
                                "Unknown user"
                            }

                        </p>

                    </div>

                </div>


                {/* Created At */}

                <div className="flex items-center gap-3">

                    <Clock3
                        size={16}
                        className="text-muted shrink-0"
                    />

                    <div>

                        <p className="text-[11px] text-muted">
                            Created on
                        </p>

                        <p className="text-xs text-foreground mt-0.5">

                            {formatDate(task.createdAt)}

                        </p>

                    </div>

                </div>

            </div>

        </div>

    );

}


// ================= MEMBER INFORMATION =================

function MemberInfo({
    member
}: {
    member: ProjectMember;
}) {

    return (

        <div className="flex items-center gap-3 min-w-0">


            {/* Profile Image */}

            <MemberAvatar
                key={member.image}
                name={member.name}
                image={member.image}
            />


            {/* Name and Email */}

            <div className="flex-1 min-w-0">

                <p className="text-xs font-medium text-foreground truncate">

                    {member.name || "Unnamed developer"}

                </p>

                <p
                    title={member.email}
                    className="text-[11px] text-muted truncate mt-0.5"
                >

                    {member.email}

                </p>

            </div>


            {/* Project Role */}

            <span className="text-[10px] capitalize text-muted bg-surface-hover border border-border px-2 py-1 rounded-md shrink-0">

                {member.role}

            </span>

        </div>

    );

}