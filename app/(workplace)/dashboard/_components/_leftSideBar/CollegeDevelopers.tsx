import { GraduationCap, MessageSquare } from "lucide-react";
import type { Developer } from "@/types";
import DeveloperAvatar from "./DeveoperAvastar";


interface Props {
    developers: Developer[];
    selectedId: string;
    onSelect: (id: string) => void;
}

export default function CollegeDevelopers({developers, selectedId, onSelect, }: Props) {
    return (
        <section>

            <div className="flex items-center justify-between px-2 pb-3 pt-2">

                <div className="flex items-center gap-2 text-muted">

                    <GraduationCap size={15} />
                    <h2 className="text-[11px] font-semibold tracking-widest">
                        MY COLLEGE
                    </h2>
                </div>

                <span className="text-xs text-primary">
                    Discover
                </span>

            </div>

            <div className="space-y-1">

                {developers.map((developer) => (
                    <button
                        key={developer.id}
                        onClick={() => onSelect(developer.id)}
                        className={`flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors
                            ${selectedId === developer.id
                                ? "bg-primary-soft"
                                : "hover:bg-surface-hover"
                            }`}
                    >

                        {/* <div className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface-hover text-sm font-semibold text-primary">
                            {developer.initials}
                        </div> */}

                        <DeveloperAvatar
                            developerId={developer.id}
                            name={developer.name}
                            image={developer.image}
                            size={40}
                        />

                        <div className="min-w-0 flex-1">

                            <h3 className="truncate text-sm font-medium">
                                {developer.name}
                            </h3>

                            <p className="mt-1 truncate text-xs text-muted">
                                {developer.role}
                            </p>

                        </div>

                        <MessageSquare
                            size={16}
                            className="shrink-0 text-muted"
                        />

                    </button>
                ))}

                {developers.length === 0 && (
                    <p className="p-3 text-xs text-muted">
                        No developers found.
                    </p>
                )}

            </div>

        </section>
    );
}