"use client";

import {
    X,
    UserPlus,
    Search,
    Check,
    Loader2
} from "lucide-react";

import { useState } from "react";
import type { Developer } from "@/types";
import { useRouter } from "next/navigation";

interface AddMemberModalProps {
    isOpen: boolean;
    onClose: () => void;
    projectId: string;
    developers: Developer[];
}

export default function AddMemberModal({
    isOpen,
    onClose,
    projectId,
    developers
}: AddMemberModalProps) {

    // ================= STATES =================

    const [search, setSearch] = useState("");
    const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const router = useRouter();


    // ================= FILTER DEVELOPERS =================

    const filteredDevelopers = developers.filter(
        (developer) =>
            developer.name.toLowerCase()
                .includes(search.trim().toLowerCase())
    );


    // ================= SELECT MEMBERS =================

    const toggleMember = (id: string) => {

        if (isLoading) return;

        setSelectedMembers((prev) =>
            prev.includes(id)
                ? prev.filter((memberId) => memberId !== id)
                : [...prev, id]
        );
    };


    // ================= CLOSE MODAL =================

    const handleClose = () => {
        setSearch("");
        setSelectedMembers([]);
        setError("");
        onClose();
    };


    // ================= ADD MEMBERS =================

    const handleSubmit = async () => {

        if (isLoading || selectedMembers.length === 0) return;

        setError("");
        setIsLoading(true);

        try {

            const response = await fetch(
                `/api/project/${projectId}/members`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        memberIds: selectedMembers
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to add members");
                return;
            }

            handleClose();
            router.refresh();

        } catch (error) {

            console.error(error);
            setError("Something went wrong");

        } finally {

            setIsLoading(false);

        }
    };


    if (!isOpen) return null;


    // ================= UI =================

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="add-member-title"
                aria-busy={isLoading}
                className="w-full max-w-md rounded-xl border border-border bg-surface shadow-xl"
            >

                {/* Header */}

                <div className="flex items-center justify-between border-b border-border p-5">

                    <div className="flex items-center gap-3">

                        <div className="rounded-lg bg-primary-soft p-3 text-primary">
                            <UserPlus size={22} />
                        </div>

                        <div>
                            <h2
                                id="add-member-title"
                                className="text-lg font-semibold"
                            >
                                Add Members
                            </h2>

                            <p className="text-xs text-muted">
                                Add developers to your project
                            </p>
                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isLoading}
                        aria-label="Close modal"
                        className="text-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>

                </div>


                {/* Search */}

                <div className="p-5">

                    <div className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-3 focus-within:border-primary">

                        <Search size={18} className="text-muted" />

                        <input
                            type="text"
                            value={search}
                            disabled={isLoading}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search college developers..."
                            className="w-full bg-transparent text-sm outline-none disabled:opacity-50"
                        />

                    </div>


                    {/* Developer List */}

                    <p className="mb-3 mt-5 text-xs font-medium text-muted">
                        COLLEGE DEVELOPERS
                    </p>

                    <div className="max-h-64 min-h-40 space-y-2 overflow-y-auto">

                        {filteredDevelopers.map((developer) => {

                            const isSelected =
                                selectedMembers.includes(developer.id);

                            return (

                                <button
                                    type="button"
                                    key={developer.id}
                                    disabled={isLoading}
                                    onClick={() => toggleMember(developer.id)}
                                    aria-pressed={isSelected}
                                    className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60
                                        ${isSelected
                                            ? "border-primary bg-primary-soft"
                                            : "border-border hover:bg-surface-hover"
                                        }`}
                                >

                                    {/* Developer Avatar */}

                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
                                        {developer.initials}
                                    </div>


                                    {/* Developer Information */}

                                    <div className="min-w-0 flex-1">

                                        <p className="truncate text-sm font-medium">
                                            {developer.name}
                                        </p>

                                        <p className="text-xs text-muted">
                                            {developer.role}
                                        </p>

                                    </div>


                                    {/* Selection Checkbox */}

                                    <div className={`flex size-5 shrink-0 items-center justify-center rounded border
                                        ${isSelected
                                            ? "border-primary bg-primary text-background"
                                            : "border-muted"
                                        }`}
                                    >

                                        {isSelected && (
                                            <Check size={14} />
                                        )}

                                    </div>

                                </button>

                            );

                        })}


                        {/* Empty State */}

                        {filteredDevelopers.length === 0 && (

                            <div className="flex flex-col items-center justify-center py-10 text-muted">

                                <Search size={26} />

                                <p className="mt-3 text-sm">
                                    No developers found
                                </p>

                            </div>

                        )}

                    </div>

                </div>


                {/* Error Message */}

                {error && (
                    <div className="px-5 pb-4">

                        <p
                            role="alert"
                            className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400"
                        >
                            {error}
                        </p>

                    </div>
                )}


                {/* Footer */}

                <div className="flex items-center justify-between gap-3 border-t border-border p-5">

                    <p className="text-xs text-muted">
                        {selectedMembers.length} selected
                    </p>

                    <div className="flex gap-3">

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isLoading}
                            className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={
                                selectedMembers.length === 0 ||
                                isLoading
                            }
                            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-background hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                        >

                            {isLoading ? (
                                <>
                                    <Loader2
                                        size={16}
                                        className="animate-spin"
                                    />
                                    Adding...
                                </>
                            ) : (
                                "Add Members"
                            )}

                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
}