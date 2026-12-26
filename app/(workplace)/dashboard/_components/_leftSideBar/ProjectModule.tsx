import { FolderGit2 } from "lucide-react";
import { Project } from "@/types/project";
import ProjectAvatar from "./ProjectAvaster";

interface Props {
    projects: Project[];
    selectedId: string;
    onSelect: (id: string) => void;
}

export default function ProjectModule({
    projects,
    selectedId,
    onSelect,
}: Props) {
    return (
        <section>
            <div className="flex items-center justify-between px-2 pb-3 pt-2">

                <div className="flex items-center gap-2 text-muted">
                    <FolderGit2 size={14} />

                    <h2 className="text-[11px] font-semibold tracking-widest">
                        MY PROJECTS
                    </h2>
                </div>

                <span className="text-xs text-muted">
                    {projects.length}
                </span>

            </div>

            <div className="space-y-1">

                {projects.map((project) => (
                    <button
                        key={project.id}
                        onClick={() => onSelect(project.id)}
                        className={`flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors
                            ${selectedId === project.id
                                ? "bg-primary-soft"
                                : "hover:bg-surface-hover"
                            }`}
                    >

                        {/* <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-sm font-semibold text-primary">
                            {project.initials}
                        </div> */}

                        <ProjectAvatar
                            projectId={project.id}
                            size={48}
                        />


                        <div className="min-w-0 flex-1">

                            <div className="flex items-center justify-between gap-2">

                                <h3 className="truncate text-sm font-medium">
                                    {project.name}
                                </h3>

                                <span className="shrink-0 text-[10px] text-muted">
                                    {project.time}
                                </span>

                            </div>

                            <div className="mt-1.5 flex items-center justify-between gap-2">

                                <p className="truncate text-xs text-muted">
                                    {project.message}
                                </p>

                                {project.unread > 0 && (
                                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                                        {project.unread}
                                    </span>
                                )}

                            </div>

                        </div>

                    </button>
                ))}

                {projects.length === 0 && (
                    <p className="p-3 text-xs text-muted">
                        No projects found.
                    </p>
                )}

            </div>

        </section>
    );
}