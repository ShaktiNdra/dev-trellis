// ================= COLOR PALETTES =================

const colors = [
    { bg: "#252542", fg: "#A5B4FC" }, // Indigo
    { bg: "#17352D", fg: "#6EE7B7" }, // Emerald
    { bg: "#3B2E1C", fg: "#FCD34D" }, // Amber
    { bg: "#1B3048", fg: "#93C5FD" }, // Blue
    { bg: "#30243E", fg: "#C4B5FD" }, // Violet
    { bg: "#3D2430", fg: "#FDA4AF" }, // Rose
    { bg: "#19353B", fg: "#67E8F9" }, // Cyan
    { bg: "#29333F", fg: "#CBD5E1" }, // Slate
    { bg: "#40291F", fg: "#FDBA74" }, // Orange
    { bg: "#293820", fg: "#BEF264" }, // Lime
    { bg: "#183631", fg: "#5EEAD4" }, // Teal
    { bg: "#38243A", fg: "#F0ABFC" }, // Fuchsia
];


// ================= GEOMETRIC SHAPES =================

const shapes = [

    // Diamond
    "M30 8 L52 30 L30 52 L8 30 Z M30 20 L40 30 L30 40 L20 30 Z",

    // Grid
    "M10 10 H27 V27 H10 Z M33 10 H50 V27 H33 Z M10 33 H27 V50 H10 Z M33 33 H50 V50 H33 Z",

    // Triangle
    "M30 7 L54 49 H6 Z M30 25 L40 42 H20 Z",

    // Hexagon
    "M30 5 L52 18 V42 L30 55 L8 42 V18 Z M30 18 L41 24 V36 L30 42 L19 36 V24 Z",

    // Orbit
    "M30 5 A25 25 0 1 0 30 55 A25 25 0 1 0 30 5 Z M30 15 A15 15 0 1 0 30 45 A15 15 0 1 0 30 15 Z M30 23 A7 7 0 1 0 30 37 A7 7 0 1 0 30 23 Z",

    // Cross
    "M21 7 H39 V21 H53 V39 H39 V53 H21 V39 H7 V21 H21 Z",

    // Layers
    "M30 6 L54 20 L30 34 L6 20 Z M6 29 L30 43 L54 29 V37 L30 51 L6 37 Z",

    // Abstract
    "M8 8 H30 L8 30 Z M35 8 H52 V25 Z M8 35 L25 52 H8 Z M52 30 V52 H30 Z M30 18 L42 30 L30 42 L18 30 Z",

    // Cube
    "M30 5 L53 18 L30 31 L7 18 Z M7 23 L27 35 V55 L7 43 Z M33 35 L53 23 V43 L33 55 Z",

    // Spark
    "M30 3 L37 23 L57 30 L37 37 L30 57 L23 37 L3 30 L23 23 Z",

    // Wave
    "M5 20 L18 8 L42 32 L55 20 V32 L42 44 L18 20 L5 32 Z M5 38 L18 26 L42 50 L55 38 V48 L42 58 L18 36 L5 48 Z",

    // Aperture
    "M30 5 L51 17 L38 17 L25 5 Z M53 22 V43 L46 32 L46 18 Z M48 47 L30 56 L37 44 L51 38 Z M25 55 L7 44 L21 44 L34 55 Z M5 39 V18 L12 29 L12 43 Z M10 13 L27 4 L21 16 L7 23 Z",

    // Pyramid
    "M30 5 L55 50 L30 39 Z M26 12 L5 50 L26 39 Z M10 54 L30 44 L50 54 Z",

    // Infinity
    "M30 21 C6 -6 -10 45 15 47 C23 47 27 42 30 38 C54 65 70 15 45 13 C37 13 33 17 30 21 Z M24 30 C7 9 3 42 16 38 Z M36 30 C53 51 57 18 44 22 Z",

    // Prism
    "M9 9 H29 L51 31 V51 H31 L9 29 Z M31 9 H51 V29 Z M9 31 L29 51 H9 Z",

    // Petals
    "M30 30 C-5 30 5 -5 30 30 C30 -5 65 5 30 30 C65 30 55 65 30 30 C30 65 -5 55 30 30 Z",
];


// ================= HASH FUNCTION =================

function generateHash(value: string): number {
    let hash = 2166136261;

    for (let i = 0; i < value.length; i++) {
        hash ^= value.charCodeAt(i);
        hash = Math.imul(hash, 23423423);
    }

    return hash >>> 0;
}


// ================= COMPONENT PROPS =================

interface ProjectAvatarProps {
    projectId: string;
    size?: number;
    className?: string;
}


// ================= COMPONENT =================

export default function ProjectAvatar({
    projectId,
    size = 48,
    className = "",
}: ProjectAvatarProps) {

    const hash = generateHash(projectId);

    const shapeIndex = hash % shapes.length;

    const colorIndex =
        Math.floor(hash / shapes.length) % colors.length;

    const shape = shapes[shapeIndex];
    const color = colors[colorIndex];

    return (
        <div
            className={`
                flex shrink-0 items-center justify-center
                rounded-xl
                transition-colors duration-200
                ${className}
            `}
            style={{
                width: size,
                height: size,
                backgroundColor: color.bg,
            }}
            aria-hidden="true"
        >
            <svg
                viewBox="0 0 60 60"
                width={size * 0.55}
                height={size * 0.55}
                fill={color.fg}
            >
                <path
                    d={shape}
                    fillRule="evenodd"
                    clipRule="evenodd"
                />
            </svg>
        </div>
    );
}