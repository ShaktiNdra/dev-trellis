"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Check, Palette } from "lucide-react";

const themes = [
    { id: "silver", name: "Monochrome Silver" },
    { id: "amber", name: "Graphite Amber" },
    { id: "carbon", name: "Carbon Blue" },
    { id: "light", name: "Porcelain Light" }
];
export default function AppearanceSettings() {

    const { theme, setTheme } = useTheme();

    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <section className="rounded-xl border border-border bg-surface p-5">

            {/* Header */}

            <div className="flex items-center gap-3">

                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <Palette size={20} />
                </div>

                <div>
                    <h2 className="text-lg font-semibold">
                        Appearance
                    </h2>

                    <p className="text-sm text-muted">
                        Customize your workspace theme.
                    </p>
                </div>

            </div>


            {/* Theme Grid */}

            <div className="mt-6 grid md:grid-cols-4 gap-3 grid-cols-2">

                {themes.map((item) => {

                    const isActive =
                        mounted && theme === item.id;

                    return (
                        <button
                            key={item.id}
                            type="button"
                            disabled={!mounted}
                            aria-pressed={isActive}
                            onClick={() => setTheme(item.id)}
                            className={`cursor-pointer rounded-xl border p-3 text-left transition-colors
                                ${isActive
                                    ? "border-primary bg-primary-soft"
                                    : "border-border hover:bg-surface-hover"
                                }`}
                        >

                            {/* Theme Preview */}

                            <div
                                data-theme={item.id}
                                className="flex h-24 gap-2 rounded-lg border border-border bg-background p-2"
                            >

                                {/* Sidebar */}

                                <div className="flex w-1/4 flex-col items-center gap-2 rounded bg-surface p-2">

                                    {[0, 1, 2].map((index) => (
                                        <div
                                            key={index}
                                            className={`size-2 rounded-sm bg-primary
                                                ${index === 0
                                                    ? "opacity-100"
                                                    : "opacity-30"
                                                }`}
                                        />
                                    ))}

                                </div>


                                {/* Workspace */}

                                <div className="flex flex-1 flex-col gap-2">

                                    <div className="h-4 rounded bg-surface" />

                                    <div className="h-1.5 w-2/3 rounded bg-primary" />

                                    <div className="flex-1 rounded bg-surface" />

                                </div>

                            </div>


                            {/* Theme Name */}

                            <div className="mt-3 flex items-center justify-between gap-2">

                                <span className="text-xs font-medium">
                                    {item.name}
                                </span>

                                {isActive && (
                                    <Check
                                        size={16}
                                        className="shrink-0 text-primary"
                                    />
                                )}

                            </div>

                        </button>
                    );
                })}

            </div>

            <p className="mt-4 text-xs text-muted">
                Your theme preference is saved on this device.
            </p>

        </section>
    );
}