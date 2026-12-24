import {
    ListTodo,
    Users,
    FileText
} from "lucide-react";

import { FaGithub } from "react-icons/fa";
import type { ProjectTab } from "@/types";

interface Props {
    activeTab: Exclude<ProjectTab, "Chat">;
}

const icons = {
    Tasks: ListTodo,
    GitHub: FaGithub,
    Members: Users,
    Files: FileText,
};

export default function ProjectModule({
    activeTab
}: Props) {

    const Icon = icons[activeTab];

    return (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6">

            <div className="flex size-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <Icon size={30} />
            </div>

            <h2 className="text-xl font-semibold">
                Project {activeTab}
            </h2>

            <p className="text-center text-sm text-muted">
                This module will be implemented later.
            </p>

        </div>
    );
}