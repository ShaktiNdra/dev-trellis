import type { Developer } from "@/types";
import type { CollegeDeveloper } from "@/types/user";
import { getInitials } from "./getInitials";

export function transformDeveloper(developer: CollegeDeveloper): Developer {
    const name = developer.name?.trim() || "Developer";

    return {
        id: developer.id,
        name,
        initials: getInitials(name),
        role: developer.role,
        image: developer.image
    };
}
