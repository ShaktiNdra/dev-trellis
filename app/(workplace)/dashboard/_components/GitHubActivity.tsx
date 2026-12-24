import {
    GitPullRequest,
    ArrowUpRight
} from "lucide-react";

import { FaGithub } from "react-icons/fa";

export default function GitHubActivity() {
    return (
        <div className="ml-0 mt-6 max-w-95 rounded-xl border border-border bg-surface p-4 sm:ml-11">

            <div className="flex items-center gap-2 text-muted">

                <FaGithub size={18} />

                <span className="text-[11px] font-semibold tracking-wider">
                    GITHUB ACTIVITY
                </span>

            </div>

            <div className="my-3 border-t border-border" />

            <div className="flex items-start gap-3">

                <div className="rounded-lg bg-review/10 p-2 text-review">
                    <GitPullRequest size={20} />
                </div>

                <div>

                    <h3 className="text-sm font-semibold">
                        Pull request #24 opened
                    </h3>

                    <p className="mt-1 text-xs text-muted">
                        Implement authentication module
                    </p>

                </div>

            </div>

            <div className="mt-4 flex items-center justify-between">

                <button className="flex items-center gap-1 rounded-md bg-primary-soft px-3 py-1.5 text-xs text-primary">

                    View pull request

                    <ArrowUpRight size={13} />

                </button>

                <span className="text-[10px] text-muted">
                    10:35 AM
                </span>

            </div>

        </div>
    );
}