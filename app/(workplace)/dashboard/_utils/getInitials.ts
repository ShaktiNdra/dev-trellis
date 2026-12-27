export function getInitials(name: string | null | undefined, fallback = "D"): string {
    return name?.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0))
        .join("")
        .toUpperCase() || fallback;
}
