"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
    ShieldCheck,
    Globe,
    Lock,
    Check,
    Info,
    Loader2
} from "lucide-react";

type Visibility = "public" | "private";

interface Props {
    visibility: Visibility;
}

export default function ProfilePrivacy({
    visibility
}: Props) {

    const [selected, setSelected] =
        useState<Visibility>(visibility);

    const [saved, setSaved] =
        useState<Visibility>(visibility);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const hasChanges = selected !== saved;


    // ================= UPDATE PRIVACY =================

    async function handleSave() {

        if (!hasChanges || loading) return;

        setLoading(true);
        setError("");
        setSuccess("");
        const router = useRouter();

        try {

            const response = await fetch("/api/user/visibility", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    visibility: selected
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to update privacy"
                );
            }

            setSaved(selected);
            setSuccess("Privacy settings updated.");
            router.refresh();

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );

        } finally {

            setLoading(false);

        }
    }


    // ================= PRIVACY OPTIONS =================

    const options = [
        {
            value: "public",
            title: "Public account",
            description:
                "Allow other developers to discover and add you to projects.",
            icon: Globe
        },
        {
            value: "private",
            title: "Private account",
            description:
                "Prevent other developers from adding you to new projects.",
            icon: Lock
        }
    ] as const;

    console.log(selected);


    return (
        <section className="overflow-hidden rounded-2xl border border-border bg-surface">

            {/* ================= HEADER ================= */}

            <div className="flex items-center gap-3 border-b border-border p-5 sm:p-6">

                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">

                    <ShieldCheck size={23} />

                </div>

                <div>

                    <h2 className="text-base font-semibold text-foreground">
                        Privacy & discoverability
                    </h2>

                    <p className="mt-1 text-xs text-muted">
                        Manage who can add you to projects.
                    </p>

                </div>

            </div>


            {/* ================= PRIVACY OPTIONS ================= */}

            <div className="space-y-5 p-5 sm:p-6">

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                    {options.map((option) => {

                        const Icon = option.icon;
                        const isSelected = selected === option.value;

                        return (
                            <button
                                key={option.value}
                                type="button"
                                disabled={loading}
                                aria-pressed={isSelected}
                                onClick={() => {
                                    setSelected(option.value);
                                    setError("");
                                    setSuccess("");
                                }}
                                className={`cursor-pointer rounded-xl border p-4 text-left transition-colors disabled:cursor-not-allowed ${
                                    isSelected
                                        ? "border-primary bg-primary-soft"
                                        : "border-border bg-background hover:bg-surface-hover"
                                }`}
                            >

                                <div className="mb-4 flex items-center justify-between">

                                    <Icon
                                        size={24}
                                        strokeWidth={1.7}
                                        className="text-primary"
                                    />

                                    <div className={`flex size-5 items-center justify-center rounded-full border ${
                                        isSelected
                                            ? "border-primary bg-primary"
                                            : "border-muted"
                                    }`}>

                                        {isSelected && (
                                            <Check
                                                size={13}
                                                className="text-primary-foreground"
                                            />
                                        )}

                                    </div>

                                </div>

                                <h3 className="text-sm font-semibold text-foreground">
                                    {option.title}
                                </h3>

                                <p className="mt-2 text-xs leading-relaxed text-muted">
                                    {option.description}
                                </p>

                            </button>
                        );
                    })}

                </div>


                {/* ================= INFORMATION ================= */}

                <div className="flex items-start gap-2 text-muted">

                    <Info
                        size={16}
                        className="mt-0.5 shrink-0"
                    />

                    <p className="text-xs leading-relaxed">
                        Changing your visibility will not affect
                        your existing projects or contributions.
                    </p>

                </div>


                {/* ================= FEEDBACK ================= */}

                {error && (
                    <p role="alert" className="text-xs text-red-400">
                        {error}
                    </p>
                )}

                {success && (
                    <p role="status" className="text-xs text-green-400">
                        {success}
                    </p>
                )}

            </div>


            {/* ================= FOOTER ================= */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4 sm:px-6">

                <p className="text-xs text-muted">
                    {hasChanges
                        ? "Unsaved changes"
                        : "All changes saved"}
                </p>

                <div className="flex items-center gap-2">

                    <button
                        type="button"
                        disabled={!hasChanges || loading}
                        onClick={() => {
                            setSelected(saved);
                            setError("");
                            setSuccess("");
                        }}
                        className="cursor-pointer rounded-lg border border-border px-4 py-2 text-sm text-foreground transition-colors hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={!hasChanges || loading}
                        className="flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >

                        {loading && (
                            <Loader2
                                size={15}
                                className="animate-spin"
                            />
                        )}

                        {loading ? "Saving..." : "Save changes"}

                    </button>

                </div>

            </div>

        </section>
    );
}