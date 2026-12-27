"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

export default function ThemeProvider({
    children
}: {
    children: ReactNode;
}) {
    return (
        <NextThemesProvider
            attribute="data-theme"
            defaultTheme="silver"
            themes={["silver", "amber", "carbon", "light"]}
            enableSystem={false}
            enableColorScheme={false}
            storageKey="devtrellis-theme"
            disableTransitionOnChange
        >
            {children}
        </NextThemesProvider>
    );
}