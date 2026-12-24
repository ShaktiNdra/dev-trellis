import {
    MessageSquare,
    ListTodo,
    Users,
    FileText
} from "lucide-react";

import { FaGithub } from "react-icons/fa";
import { ProjectTab } from "@/types";

const tabs = [
    { name: "Chat", icon: MessageSquare },
    { name: "Tasks", icon: ListTodo },
    { name: "GitHub", icon: FaGithub },
    { name: "Members", icon: Users },
    { name: "Files", icon: FileText },
] as const;

interface Props {
    activeTab: ProjectTab;
    onTabChange: (tab: ProjectTab) => void;
}

export default function ProjectTabs({
    activeTab,
    onTabChange,
}: Props) {
    return (
        <div className="flex shrink-0 gap-7 overflow-x-auto border-b border-border bg-surface px-5">

            {tabs.map(({ name, icon: Icon }) => (
                <button
                    key={name}
                    onClick={() => onTabChange(name)}
                    className={`flex shrink-0 items-center gap-2 border-b-2 py-3.5 text-sm transition-colors
                        ${activeTab === name
                            ? "border-primary text-primary"
                            : "border-transparent text-muted hover:text-foreground"
                        }`}
                >

                    <Icon size={15} />

                    {name}

                </button>
            ))}

        </div>
    );
}