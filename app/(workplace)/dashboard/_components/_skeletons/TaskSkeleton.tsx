export default function TaskSkeleton() {
    return (
        <div
            role="status"
            aria-label="Loading tasks"
            className="flex h-full w-full flex-col overflow-hidden bg-background"
        >

            


            {/* ================= TASK GRID ================= */}

            <div className="min-h-0 flex-1 overflow-hidden p-5">

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">

                    {Array.from({ length: 10 }).map((_, index) => (

                        <div
                            key={index}
                            className="space-y-5 rounded-xl border border-border bg-surface p-5 motion-safe:animate-pulse"
                        >

                            {/* ================= TASK ID AND PRIORITY ================= */}

                            <div className="flex items-center justify-between">

                                <div className="h-3 w-24 rounded bg-surface-hover" />

                                <div className="h-4 w-20 rounded bg-surface-hover" />

                            </div>


                            {/* ================= TITLE AND DESCRIPTION ================= */}

                            <div className="space-y-3">

                                <div className="h-5 w-3/4 rounded-md bg-surface-hover" />

                                <div className="h-3 w-full rounded bg-surface-hover" />

                                <div className="h-3 w-2/3 rounded bg-surface-hover" />

                            </div>


                            {/* ================= TASK STATUS ================= */}

                            <div className="space-y-3">

                                <div className="h-3 w-20 rounded bg-surface-hover" />

                                <div className="flex items-center gap-3 rounded-lg py-2">

                                    <div className="size-3 rounded-full bg-surface-hover" />

                                    <div className="h-4 w-24 rounded bg-surface-hover" />

                                    <div className="ml-auto size-3 rounded bg-surface-hover" />

                                </div>

                            </div>


                            {/* ================= ASSIGNED MEMBERS ================= */}

                            <div className="space-y-4 border-t border-border pt-5">

                                <div className="h-3 w-32 rounded bg-surface-hover" />

                                <div className="flex items-center gap-3">

                                    {/* Avatar */}

                                    <div className="size-10 shrink-0 rounded-full bg-surface-hover" />

                                    {/* Member Information */}

                                    <div className="min-w-0 flex-1 space-y-2">

                                        <div className="h-3 w-3/4 rounded bg-surface-hover" />

                                        <div className="h-3 w-full rounded bg-surface-hover" />

                                    </div>

                                    {/* Role */}

                                    <div className="h-6 w-12 shrink-0 rounded-md bg-surface-hover" />

                                </div>

                            </div>


                            {/* ================= TASK METADATA ================= */}

                            <div className="space-y-5 border-t border-border pt-5">

                                {Array.from({ length: 3 }).map((_, i) => (

                                    <div
                                        key={i}
                                        className="flex items-center gap-3"
                                    >

                                        {/* Metadata Icon */}

                                        <div className="size-5 shrink-0 rounded-md bg-surface-hover" />

                                        {/* Metadata Information */}

                                        <div className="flex-1 space-y-2">

                                            <div className="h-3 w-16 rounded bg-surface-hover" />

                                            <div className="h-3 w-24 rounded bg-surface-hover" />

                                        </div>

                                    </div>

                                ))}

                            </div>

                        </div>

                    ))}

                </div>

            </div>

        </div>
    );
}