import {
    GraduationCap,
    MessageSquare
} from "lucide-react";

import { Developer } from "@/types";

interface Props {
    developer: Developer;
}

export default function DeveloperProfile({
    developer
}: Props) {
    return (
        <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">

            <div className="mb-6 flex size-24 items-center justify-center rounded-full border border-primary/20 bg-primary-soft text-3xl font-semibold text-primary">
                {developer.initials}
            </div>

            <h2 className="text-2xl font-semibold">
                {developer.name}
            </h2>

            <p className="mt-2 text-sm text-muted">
                {developer.role}
            </p>

            <div className="mt-4 flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs text-muted">

                <GraduationCap size={16} />

                Same college

            </div>

            <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">
                Connect with fellow developers, exchange ideas
                and collaborate on new projects.
            </p>

            <button className="mt-6 flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">

                <MessageSquare size={17} />

                Send message request

            </button>

            <p className="mt-3 text-xs text-muted">
                Messaging begins when the request is accepted.
            </p>

            <p className="mt-3 text-xs text-orange-400">
                This module will be implemented later.
            </p>


        </div>
    );
}