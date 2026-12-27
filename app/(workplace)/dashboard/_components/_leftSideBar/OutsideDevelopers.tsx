import { Globe, MessageSquare } from "lucide-react";
import type { Developer } from "@/types";
import DeveloperAvatar from "./DeveoperAvastar";

interface Props {
    developers: Developer[];
    selectedId: string;
    onSelect: (id: string) => void;
}

export default function OutsideDevelopers({
    developers,
    selectedId,
    onSelect,
}: Props) {
    return (
        <section>

            {/* Section Header */}

            <div className="flex items-center justify-between px-2 pb-3 pt-2">

                <div className="flex items-center gap-2 text-muted">

                    <Globe size={15} />

                    <h2 className="text-[11px] font-semibold tracking-widest">
                        EXPLORE DEVELOPERS
                    </h2>

                </div>

                <span className="text-xs text-primary">
                    Discover
                </span>

            </div>

            {/* Developers List */}

            <div className="space-y-1">

                {developers.map((developer) => (

                    <button
                        type="button"
                        key={developer.id}
                        onClick={() => onSelect(developer.id)}
                        className={`flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors
                            ${selectedId === developer.id
                                ? "bg-primary-soft"
                                : "hover:bg-surface-hover"
                            }`}
                    >

                        {/* Developer Avatar */}

                        <DeveloperAvatar
                            developerId={developer.id}
                            name={developer.name}
                            image={developer.image}
                            size={40}
                        />

                        {/* Developer Information */}

                        <div className="min-w-0 flex-1">

                            <h3 className="truncate text-sm font-medium">
                                {developer.name}
                            </h3>

                            <p className="mt-1 truncate text-xs text-muted">
                                {developer.role}
                            </p>

                        </div>

                        {/* Message Icon */}

                        <MessageSquare
                            size={16}
                            className="shrink-0 text-muted"
                        />

                    </button>

                ))}

                {/* Empty State */}

                {developers.length === 0 && (

                    <div className="flex flex-col items-center gap-2 px-4 py-6">

                        <Globe
                            size={24}
                            className="text-muted"
                        />

                        <p className="text-center text-xs text-muted">
                            No developers found from other colleges.
                        </p>

                    </div>

                )}

            </div>

        </section>
    );
}