export default function ProfileSkeleton() {

    const developers = [
        "w-3/4",
        "w-1/2",
        "w-4/5",
        "w-2/3"
    ];

    return (
        <div
            role="status"
            aria-label="Loading developers"
            className="w-full space-y-4 motion-safe:animate-pulse"
        >

            {developers.map((width, index) => (

                <div
                    key={index}
                    className="flex items-center gap-3 rounded-lg px-2 py-3"
                >

                    {/* ================= DEVELOPER AVATAR ================= */}

                    <div className="size-10 shrink-0 rounded-full bg-surface-hover" />


                    {/* ================= DEVELOPER INFORMATION ================= */}

                    <div className="min-w-0 flex-1 space-y-2">

                        {/* Developer Name */}

                        <div
                            className={`h-4 rounded-md bg-surface-hover ${width}`}
                        />


                        {/* Developer Role */}

                        <div className="h-3 w-16 rounded-md bg-surface-hover" />

                    </div>


                    {/* ================= MESSAGE ICON ================= */}

                    <div className="size-4 shrink-0 rounded bg-surface-hover" />

                </div>

            ))}

        </div>
    );
}