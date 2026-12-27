"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
    GraduationCap,
    Pencil,
    Mail,
    Code2,
    ArrowUpRight,
    Plus,
    Globe,
    Lock,
    ShieldQuestion,
    Check,
    X,
    Loader2
} from "lucide-react";

import { FaLinkedin } from "react-icons/fa";

import type { CurrentUser } from "@/types/user";

import DeveloperAvatar from "../../_components/_leftSideBar/DeveoperAvastar";

interface Props {
    user: CurrentUser;
    collegeName: string | null;
}

export default function ProfileHeader({
    user,
    collegeName
}: Props) {

    const router = useRouter();

    // ================= STATES =================

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        name: user.name ?? "",
        role: user.role ?? "",
        linkedinUrl: user.linkedinUrl ?? ""
    });


    // ================= ACCOUNT VISIBILITY =================

    const isPublic = user.visibility === "public";
    const isPrivate = user.visibility === "private";

    const VisibilityIcon = isPublic
        ? Globe
        : isPrivate
            ? Lock
            : ShieldQuestion;

    const visibilityLabel = isPublic
        ? "Public account"
        : isPrivate
            ? "Private account"
            : "Unknown visibility";


    // ================= START EDITING =================

    function handleEdit() {

        setFormData({
            name: user.name ?? "",
            role: user.role ?? "",
            linkedinUrl: user.linkedinUrl ?? ""
        });

        setError("");
        setIsEditing(true);
    }


    // ================= CANCEL EDITING =================

    function handleCancel() {

        setFormData({
            name: user.name ?? "",
            role: user.role ?? "",
            linkedinUrl: user.linkedinUrl ?? ""
        });

        setError("");
        setIsEditing(false);
    }


    // ================= HANDLE INPUT =================

    function handleChange(
        field: keyof typeof formData,
        value: string
    ) {

        setFormData((prev) => ({
            ...prev,
            [field]: value
        }));
    }


    // ================= SAVE PROFILE =================

    async function handleSave() {

        if (loading) return;

        if (!formData.name.trim()) {
            setError("Name is required.");
            return;
        }

        setLoading(true);
        setError("");

        try {

            const response = await fetch("/api/user/profile", {
                method: "PATCH",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name: formData.name.trim(),
                    role: formData.role.trim(),
                    linkedinUrl: formData.linkedinUrl.trim()
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to update profile"
                );
            }

            setIsEditing(false);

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


    // ================= INPUT STYLING =================

    const inputClass =
        "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-primary disabled:opacity-60";


    return (
        <section className="overflow-hidden rounded-2xl border border-border bg-surface">

            <div className="p-5 sm:p-7">

                {/* ================= HEADER ================= */}

                <div className="mb-7 flex flex-wrap items-center justify-between gap-3">

                    <h2 className="text-[11px] font-semibold uppercase tracking-widest text-muted">
                        Developer profile
                    </h2>

                    {isEditing ? (

                        <div className="flex items-center gap-2">

                            <button
                                type="button"
                                onClick={handleCancel}
                                disabled={loading}
                                className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-muted transition-colors hover:bg-surface-hover disabled:opacity-50"
                            >
                                <X size={14} />
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={loading}
                                className="flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50"
                            >

                                {loading ? (
                                    <Loader2
                                        size={14}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Check size={14} />
                                )}

                                {loading ? "Saving..." : "Save changes"}

                            </button>

                        </div>

                    ) : (

                        <button
                            type="button"
                            onClick={handleEdit}
                            className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary hover:bg-surface-hover"
                        >
                            <Pencil size={14} />
                            Edit profile
                        </button>

                    )}

                </div>


                {/* ================= DEVELOPER IDENTITY ================= */}

                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

                    {/* Avatar */}

                    <div className="shrink-0">

                        <DeveloperAvatar
                            developerId={user.id}
                            name={user.name}
                            image={user.image}
                            size={88}
                        />

                    </div>


                    {/* Personal Information */}

                    <div className="min-w-0 flex-1 space-y-3">

                        {/* ================= NAME ================= */}

                        {isEditing ? (

                            <div className="space-y-1.5">

                                <label
                                    htmlFor="profile-name"
                                    className="text-xs font-medium text-muted"
                                >
                                    Full name
                                </label>

                                <input
                                    id="profile-name"
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) =>
                                        handleChange("name", e.target.value)
                                    }
                                    disabled={loading}
                                    placeholder="Enter your name"
                                    className={inputClass}
                                />

                            </div>

                        ) : (

                            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">

                                <h1 className="wrap-break-word text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                                    {user.name ?? "Developer"}
                                </h1>

                                <span
                                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${isPublic
                                            ? "border-success/20 bg-success/10 text-success"
                                            : "border-border bg-primary-soft text-muted"
                                        }`}
                                >
                                    <VisibilityIcon size={12} />

                                    {visibilityLabel}
                                </span>

                            </div>

                        )}


                        {/* ================= DEVELOPER ROLE ================= */}

                        {isEditing ? (

                            <div className="space-y-1.5">

                                <label
                                    htmlFor="profile-role"
                                    className="text-xs font-medium text-muted"
                                >
                                    Developer role
                                </label>

                                <input
                                    id="profile-role"
                                    type="text"
                                    value={formData.role}
                                    onChange={(e) =>
                                        handleChange("role", e.target.value)
                                    }
                                    disabled={loading}
                                    placeholder="e.g. Full Stack Developer"
                                    className={inputClass}
                                />

                            </div>

                        ) : (

                            <div className="flex items-center gap-2 text-sm text-muted">

                                <Code2
                                    size={17}
                                    strokeWidth={1.7}
                                    className="shrink-0"
                                />

                                <span className="wrap-break-word">
                                    {user.role?.trim() || "Developer"}
                                </span>

                            </div>

                        )}


                        {/* ================= COLLEGE ================= */}

                        <div className="flex items-start gap-2 text-sm text-muted">

                            <GraduationCap
                                size={18}
                                strokeWidth={1.7}
                                className="mt-0.5 shrink-0"
                            />

                            <span className="wrap-break-word leading-relaxed">
                                {collegeName ?? "College not specified"}
                            </span>

                            {isEditing && (
                                <Lock
                                    size={12}
                                    className="mt-1 shrink-0"
                                />
                            )}

                        </div>

                    </div>

                </div>

            </div>


            {/* ================= CONTACT INFORMATION ================= */}

            <div className="grid grid-cols-1 gap-5 border-t border-border px-5 py-5 sm:grid-cols-2 sm:px-7">

                {/* ================= EMAIL ================= */}

                <div className="min-w-0">

                    <h3 className="mb-2.5 text-[10px] font-semibold uppercase tracking-widest text-muted">
                        Email address
                    </h3>

                    <div className="flex items-center gap-2.5">

                        <Mail
                            size={17}
                            strokeWidth={1.7}
                            className="shrink-0 text-muted"
                        />

                        <p className="break-all text-sm font-medium text-foreground">
                            {user.email}
                        </p>

                        {isEditing && (
                            <Lock
                                size={12}
                                className="shrink-0 text-muted"
                            />
                        )}

                    </div>

                    {isEditing && (
                        <p className="mt-2 text-[11px] text-muted">
                            Email cannot be changed here.
                        </p>
                    )}

                </div>


                {/* ================= LINKEDIN ================= */}

                <div className="min-w-0">

                    <h3 className="mb-2.5 text-[10px] font-semibold uppercase tracking-widest text-muted">
                        Professional network
                    </h3>

                    {isEditing ? (

                        <div className="flex items-center gap-2">

                            <FaLinkedin
                                size={20}
                                className="shrink-0 text-[#0A66C2]"
                            />

                            <input
                                type="url"
                                aria-label="LinkedIn profile URL"
                                value={formData.linkedinUrl}
                                onChange={(e) =>
                                    handleChange(
                                        "linkedinUrl",
                                        e.target.value
                                    )
                                }
                                disabled={loading}
                                placeholder="https://linkedin.com/in/..."
                                className={inputClass}
                            />

                        </div>

                    ) : user.linkedinUrl ? (

                        <a
                            href={user.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-2.5 text-sm font-medium text-foreground transition-colors hover:text-primary"
                        >

                            <FaLinkedin
                                size={18}
                                className="shrink-0 text-[#0A66C2]"
                            />

                            <span>LinkedIn profile</span>

                            <ArrowUpRight
                                size={14}
                                className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />

                        </a>

                    ) : (

                        <button
                            type="button"
                            onClick={handleEdit}
                            className="flex cursor-pointer items-center gap-2.5 text-sm text-muted transition-colors hover:text-primary"
                        >

                            <FaLinkedin
                                size={18}
                                className="shrink-0 text-[#0A66C2]"
                            />

                            <span>Add LinkedIn profile</span>

                            <Plus size={14} />

                        </button>

                    )}

                </div>

            </div>


            {/* ================= ERROR ================= */}

            {error && (
                <div className="border-t border-border px-5 py-3 sm:px-7">
                    <p role="alert" className="text-xs text-red-400">
                        {error}
                    </p>
                </div>
            )}

        </section>
    );
}