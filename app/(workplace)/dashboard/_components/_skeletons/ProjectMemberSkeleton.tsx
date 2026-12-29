export default function ProjectMemberSkeleton() {

    const groups = [
        { role: "Owner", count: 1 },
        { role: "Admins", count: 2 },
        { role: "Members", count: 4 }
    ];

    return (
        <div
            role="status"
            aria-label="Loading project members"
            className="h-full w-full space-y-8 overflow-hidden bg-background p-6"
        >

            {groups.map((group) => (

                <section key={group.role}>

                    {/* ================= ROLE HEADER ================= */}

                    <div className="mb-5 flex items-center gap-4">

                        <span className="text-xs font-medium uppercase tracking-wider text-muted">
                            {group.role}
                        </span>

                        {/* Member Count */}

                        <div className="size-3 rounded bg-surface-hover motion-safe:animate-pulse" />

                        {/* Horizontal Divider */}

                        <div className="h-px flex-1 bg-border" />

                    </div>


                    {/* ================= MEMBER LIST ================= */}

                    <div className="space-y-3 motion-safe:animate-pulse">

                        {Array.from({ length: group.count }).map((_, i) => (

                            <div
                                key={i}
                                className="flex items-center gap-4 rounded-xl px-3 py-3"
                            >

                                {/* ================= AVATAR ================= */}

                                <div className="size-12 shrink-0 rounded-full bg-surface-hover" />


                                {/* ================= MEMBER INFORMATION ================= */}

                                <div className="min-w-0 flex-1 space-y-2">

                                    {/* Member Name */}

                                    <div
                                        className={`h-4 rounded-md bg-surface-hover ${
                                            i % 2 === 0
                                                ? "w-36"
                                                : "w-28"
                                        }`}
                                    />


                                    {/* Email Address */}

                                    <div
                                        className={`h-3 max-w-full rounded-md bg-surface-hover ${
                                            i % 2 === 0
                                                ? "w-48"
                                                : "w-40"
                                        }`}
                                    />

                                </div>


                                {/* ================= ACTION MENU ================= */}

                                <div className="flex shrink-0 items-center gap-1 px-2">

                                    <div className="size-1 rounded-full bg-muted" />

                                    <div className="size-1 rounded-full bg-muted" />

                                    <div className="size-1 rounded-full bg-muted" />

                                </div>

                            </div>

                        ))}

                    </div>

                </section>

            ))}

        </div>
    );
}