export default function DashboardSkeleton() {
    return (
        <div
            role="status"
            aria-label="Loading dashboard"
            className="flex h-dvh w-full overflow-hidden bg-background"
        >

            {/* ================= WORKSPACE SIDEBAR ================= */}

            <aside className="flex w-full shrink-0 flex-col border-r border-border bg-surface md:w-80">

                {/* ================= BRAND HEADER ================= */}

                <div className="flex items-center gap-3 px-5 pb-5 pt-6 motion-safe:animate-pulse">

                    {/* Logo */}

                    <div className="size-10 shrink-0 rounded-xl bg-surface-hover" />

                    {/* Brand Information */}

                    <div className="space-y-2">

                        <div className="h-5 w-28 rounded-md bg-surface-hover" />

                        <div className="h-3 w-36 rounded-md bg-surface-hover" />

                    </div>

                </div>


                {/* ================= SEARCH AND CREATE PROJECT ================= */}

                <div className="space-y-3 px-5 pb-5 motion-safe:animate-pulse">

                    {/* Search Bar */}

                    <div className="h-11 w-full rounded-xl bg-surface-hover" />

                    {/* Create Project Button */}

                    <div className="h-11 w-full rounded-xl bg-border" />

                </div>


                {/* ================= SCROLLABLE SIDEBAR ================= */}

                <div className="min-h-0 flex-1 overflow-hidden px-5">


                    {/* ================= MY PROJECTS ================= */}

                    <section className="border-t border-border py-5 motion-safe:animate-pulse">

                        {/* Section Heading */}

                        <div className="mb-4 flex items-center justify-between">

                            <div className="h-3 w-24 rounded bg-surface-hover" />

                            <div className="size-3 rounded bg-surface-hover" />

                        </div>


                        {/* Project List */}

                        <div className="space-y-4">

                            {Array.from({ length: 3 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="flex items-center gap-3 rounded-lg p-1"
                                >

                                    {/* Project Icon */}

                                    <div className="size-12 shrink-0 rounded-xl bg-surface-hover" />


                                    {/* Project Information */}

                                    <div className="flex-1 space-y-2">

                                        <div className="h-4 w-24 rounded bg-surface-hover" />

                                        <div className="h-3 w-16 rounded bg-surface-hover" />

                                    </div>


                                    {/* Last Message Time */}

                                    <div className="h-2 w-10 self-start rounded bg-surface-hover" />

                                </div>
                            ))}

                        </div>

                    </section>


                    {/* ================= MY COLLEGE ================= */}

                    <section className="border-t border-border py-5 motion-safe:animate-pulse">

                        {/* Section Heading */}

                        <div className="mb-5 flex items-center justify-between">

                            <div className="h-3 w-24 rounded bg-surface-hover" />

                            <div className="h-3 w-12 rounded bg-surface-hover" />

                        </div>


                        {/* College Developers */}

                        <div className="space-y-5">

                            {Array.from({ length: 3 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="flex items-center gap-3"
                                >

                                    {/* Developer Avatar */}

                                    <div className="size-10 shrink-0 rounded-full bg-surface-hover" />


                                    {/* Developer Information */}

                                    <div className="flex-1 space-y-2">

                                        <div className="h-4 w-3/4 rounded bg-surface-hover" />

                                        <div className="h-3 w-16 rounded bg-surface-hover" />

                                    </div>


                                    {/* Message Icon */}

                                    <div className="size-4 rounded bg-surface-hover" />

                                </div>
                            ))}

                        </div>

                    </section>


                    {/* ================= EXPLORE DEVELOPERS ================= */}

                    <section className="border-t border-border py-5 motion-safe:animate-pulse">

                        {/* Section Heading */}

                        <div className="mb-5 flex items-center justify-between">

                            <div className="h-3 w-36 rounded bg-surface-hover" />

                            <div className="h-3 w-12 rounded bg-surface-hover" />

                        </div>


                        {/* Outside Developers */}

                        <div className="space-y-5">

                            {Array.from({ length: 3 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="flex items-center gap-3"
                                >

                                    <div className="size-10 shrink-0 rounded-full bg-surface-hover" />

                                    <div className="flex-1 space-y-2">

                                        <div className="h-4 w-3/4 rounded bg-surface-hover" />

                                        <div className="h-3 w-16 rounded bg-surface-hover" />

                                    </div>

                                    <div className="size-4 rounded bg-surface-hover" />

                                </div>
                            ))}

                        </div>

                    </section>

                </div>


                {/* ================= USER PROFILE FOOTER ================= */}

                <div className="flex shrink-0 items-center gap-3 border-t border-border p-4 motion-safe:animate-pulse">

                    {/* Profile Avatar */}

                    <div className="size-10 shrink-0 rounded-full bg-surface-hover" />


                    {/* User Information */}

                    <div className="min-w-0 flex-1 space-y-2">

                        <div className="h-4 w-24 rounded bg-surface-hover" />

                        <div className="h-3 w-3/4 rounded bg-surface-hover" />

                    </div>


                    {/* Settings Icon */}

                    <div className="size-5 shrink-0 rounded-md bg-surface-hover" />

                </div>

            </aside>


            {/* ================= MAIN WORKSPACE ================= */}

            <main className="hidden min-w-0 flex-1 flex-col md:flex">


                {/* ================= PROJECT HEADER ================= */}

                <header className="flex shrink-0 items-center justify-between border-b border-border bg-surface px-5 py-4">

                    {/* Project Information */}

                    <div className="space-y-2 motion-safe:animate-pulse">

                        <div className="h-4 w-24 rounded bg-surface-hover" />

                        <div className="h-3 w-36 rounded bg-surface-hover" />

                    </div>


                    {/* Project Actions */}

                    <div className="flex items-center gap-5 motion-safe:animate-pulse">

                        {/* GitHub */}

                        <div className="size-5 rounded-md bg-surface-hover" />

                        {/* Add Member */}

                        <div className="size-5 rounded-md bg-surface-hover" />

                        {/* Delete Project */}

                        <div className="size-5 rounded-md bg-surface-hover" />

                    </div>

                </header>


                {/* ================= PROJECT TABS ================= */}

                <div className="flex shrink-0 items-center gap-7 border-b border-border bg-surface px-5 py-4">

                    {Array.from({ length: 3 }).map((_, i) => (
                        <div
                            key={i}
                            className="flex items-center gap-2 motion-safe:animate-pulse"
                        >

                            <div className="size-4 rounded bg-surface-hover" />

                            <div className="h-3 w-12 rounded bg-surface-hover" />

                        </div>
                    ))}

                </div>


                {/* ================= CHAT AREA ================= */}

                <div
                    className="min-h-0 flex-1 space-y-6 overflow-hidden p-6"
                    style={{
                        backgroundImage:
                            "radial-gradient(var(--color-border) 0.5px, transparent 0.5px)",
                        backgroundSize: "24px 24px"
                    }}
                >

                    {/* Date Separator */}

                    <div className="flex justify-center motion-safe:animate-pulse">

                        <div className="h-7 w-14 rounded-md bg-surface-hover" />

                    </div>


                    {/* ================= GITHUB EVENT MESSAGE ================= */}

                    <div className="flex items-start gap-3 motion-safe:animate-pulse">

                        {/* GitHub Avatar */}

                        <div className="size-8 shrink-0 rounded-full bg-surface-hover" />


                        <div className="w-full max-w-md space-y-3">

                            {/* Sender and Time */}

                            <div className="flex items-center gap-3">

                                <div className="h-3 w-16 rounded bg-surface-hover" />

                                <div className="h-3 w-8 rounded bg-surface-hover" />

                                <div className="h-2 w-12 rounded bg-surface-hover" />

                            </div>


                            {/* GitHub Event Card */}

                            <div className="overflow-hidden rounded-xl border border-border bg-surface">

                                {/* Event Header */}

                                <div className="space-y-4 p-4">

                                    <div className="h-4 w-3/4 rounded bg-surface-hover" />

                                    <div className="flex items-center justify-between">

                                        <div className="h-3 w-1/2 rounded bg-surface-hover" />

                                        <div className="h-6 w-14 rounded-md bg-surface-hover" />

                                    </div>

                                </div>


                                {/* Commit Information */}

                                <div className="space-y-4 border-t border-border p-4">

                                    <div className="h-3 w-4/5 rounded bg-surface-hover" />

                                    <div className="h-3 w-2/3 rounded bg-surface-hover" />

                                    <div className="h-2 w-1/3 rounded bg-surface-hover" />

                                </div>


                                {/* GitHub Link */}

                                <div className="border-t border-border p-4">

                                    <div className="h-3 w-40 rounded bg-surface-hover" />

                                </div>

                            </div>

                        </div>

                    </div>


                    {/* ================= SENT MESSAGE ================= */}

                    <div className="flex justify-end motion-safe:animate-pulse">

                        <div className="space-y-3 rounded-xl bg-surface-hover p-4">

                            <div className="h-3 w-24 rounded bg-border" />

                            <div className="ml-auto h-2 w-10 rounded bg-border" />

                        </div>

                    </div>


                    {/* ================= RECEIVED MESSAGE ================= */}

                    <div className="flex items-start gap-3 motion-safe:animate-pulse">

                        <div className="size-8 shrink-0 rounded-full bg-surface-hover" />

                        <div className="space-y-3">

                            <div className="h-3 w-24 rounded bg-surface-hover" />

                            <div className="space-y-3 rounded-xl bg-surface p-4">

                                <div className="h-3 w-40 rounded bg-surface-hover" />

                                <div className="h-3 w-28 rounded bg-surface-hover" />

                            </div>

                        </div>

                    </div>

                </div>


                {/* ================= MESSAGE INPUT ================= */}

                <div className="flex shrink-0 items-center gap-3 border-t border-border bg-surface p-4 motion-safe:animate-pulse">

                    {/* Emoji Button */}

                    <div className="size-5 shrink-0 rounded-full bg-surface-hover" />

                    {/* Attachment Button */}

                    <div className="size-5 shrink-0 rounded bg-surface-hover" />

                    {/* Message Input */}

                    <div className="h-11 flex-1 rounded-lg bg-surface-hover" />

                    {/* Send Button */}

                    <div className="size-11 shrink-0 rounded-lg bg-surface-hover" />

                </div>

            </main>

        </div>
    );
}