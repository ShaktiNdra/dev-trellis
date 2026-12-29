
"use client";

import type { Developer } from "@/types";

import DeveloperProfile from "./DeveloperProfile";
import DirectChat from "./DirectChat";

import { useDeveloperConnection } from "../../_hooks/useDeveloperConnection";

import { LoaderCircle } from "lucide-react";


// ================= PROPS =================

interface Props {
    developer: Developer;
    currentUserId: string;
    onRequestsChange: () => Promise<void>;
}


// ================= COMPONENT =================

export default function DeveloperWorkspace({
    developer,
    currentUserId,
    onRequestsChange
}: Props) {


    // ================= DEVELOPER CONNECTION =================

    const connection = useDeveloperConnection(developer.id);


    // ================= REFRESH CONNECTION =================

    const handleConnectionChange = async () => {

        await Promise.all([

            connection.refresh(),

            onRequestsChange()

        ]);

    };


    // ================= LOADING =================

    if (connection.loading) {

        return (
            <div className="flex flex-1 items-center justify-center">

                <LoaderCircle
                    size={26}
                    className="animate-spin text-muted"
                />

            </div>
        );

    }


    // ================= ERROR =================

    if (connection.error) {

        return (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6">

                <p className="text-sm text-red-400">
                    {connection.error}
                </p>

                <button
                    type="button"
                    onClick={handleConnectionChange}
                    className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-surface-hover"
                >
                    Try again
                </button>

            </div>
        );

    }


    // ================= CONNECTED =================

    if (
        connection.status === "connected" &&
        connection.conversationId
    ) {

        return (
            <DirectChat
                key={connection.conversationId}
                developer={developer}
                conversationId={connection.conversationId}
                currentUserId={currentUserId}
                onConnectionChange={handleConnectionChange}
            />
        );

    }


    // ================= NOT CONNECTED =================

    return (
        <DeveloperProfile
            developer={developer}
            status={connection.status}
            requestId={connection.requestId}
            blockedByMe={connection.blockedByMe}
            onConnectionChange={handleConnectionChange}
        />
    );

}
