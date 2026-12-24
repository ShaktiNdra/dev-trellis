"use client";

import { useState } from "react";

interface MemberAvatarProps {
    name: string | null;
    image: string | null;
}

export default function MemberAvatar({
    name,
    image
}: MemberAvatarProps) {

    const [imageError, setImageError] = useState(false);

    const initials = name
        ?.trim()
        .split(/\s+/)
        .map(word => word.charAt(0))
        .slice(0, 2)
        .join("")
        .toUpperCase() || "U";

    if (image && !imageError) {

        return (
            <img
                src={image}
                alt={name || "Member"}
                onError={() => setImageError(true)}
                className="w-9 h-9 rounded-full object-cover shrink-0"
            />
        );
    }

    return (
        <div className="w-9 h-9 rounded-full bg-primary-soft text-primary flex items-center justify-center text-xs font-semibold shrink-0">
            {initials}
        </div>
    );
}