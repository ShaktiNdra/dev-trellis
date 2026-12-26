"use client";

import { useState } from "react";

const colors = [
    { bg: "#252542", fg: "#A5B4FC" },
    { bg: "#17352D", fg: "#6EE7B7" },
    { bg: "#3B2E1C", fg: "#FCD34D" },
    { bg: "#1B3048", fg: "#93C5FD" },
    { bg: "#30243E", fg: "#C4B5FD" },
    { bg: "#3D2430", fg: "#FDA4AF" },
    { bg: "#19353B", fg: "#67E8F9" },
    { bg: "#29333F", fg: "#CBD5E1" },
];


// ================= HASH FUNCTION =================

function generateHash(value: string): number {
    let hash = 2166136261;

    for (let i = 0; i < value.length; i++) {
        hash ^= value.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    return hash >>> 0;
}


// ================= INITIALS =================

function getInitials(name: string | null): string {
    if (!name?.trim()) return "U";

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase();
}


// ================= PROPS =================

interface DeveloperAvatarProps {
    developerId: string;
    name: string | null;
    image?: string | null;
    size?: number;
    className?: string;
}


// ================= COMPONENT =================

export default function DeveloperAvatar({
    developerId,
    name,
    image,
    size = 48,
    className = "",
}: DeveloperAvatarProps) {

    const [failedImage, setFailedImage] =
        useState<string | null>(null);

    const color =
        colors[generateHash(developerId) % colors.length];
        
    const initials = getInitials(name);

    return (
        <div
            className={`
                relative flex shrink-0
                items-center justify-center
                overflow-hidden rounded-full
                font-semibold
                ${className}
            `}
            style={{
                width: size,
                height: size,
                backgroundColor: color.bg,
                color: color.fg,
                fontSize: size * 0.35,
            }}
        >
            {image && failedImage !== image ? (
                <img
                    src={image}
                    alt={name || "Developer"}
                    className="h-full w-full object-cover"
                    onError={() => setFailedImage(image)}
                />
            ) : (
                <span>{initials}</span>
            )}
        </div>
    );
}