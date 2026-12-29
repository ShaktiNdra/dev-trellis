import "client-only";

import { createClient } from "@supabase/supabase-js";
import { decodeJwt } from "jose";


// ================= TOKEN STATE =================

let cachedToken: string | null = null;
let expiresAt = 0;

let pendingRequest: Promise<string> | null = null;

const REFRESH_BUFFER = 60 * 1000;


// ================= FETCH TOKEN =================

async function fetchRealtimeToken(): Promise<string> {

    const response = await fetch("/api/realtime/token", {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin"
    });

    if (!response.ok) {

    const body = await response.json()
        .catch(() => null);

    throw new Error(
        `Realtime token API failed (${response.status}): ${
            body?.message || response.statusText
        }`
    );

}

    const { token } = await response.json();

    if (typeof token !== "string") {
        throw new Error("Invalid Realtime token");
    }

    const payload = decodeJwt(token);

    if (!payload.exp || payload.exp * 1000 <= Date.now()) {
        throw new Error("Missing or expired Realtime token");
    }

    cachedToken = token;
    expiresAt = payload.exp * 1000;

    return token;
}


// ================= GET VALID TOKEN =================

async function getRealtimeToken(): Promise<string> {

    // Return existing token if it is still valid
    if (
        cachedToken &&
        Date.now() < expiresAt - REFRESH_BUFFER
    ) {
        return cachedToken;
    }

    // Prevent simultaneous token requests
    if (pendingRequest) {
        return pendingRequest;
    }

    // Generate a new token
    pendingRequest = fetchRealtimeToken()
        .finally(() => {
            pendingRequest = null;
        });

    return pendingRequest;
}


// ================= SUPABASE CLIENT =================

let supabase: ReturnType<typeof createClient> | null = null;

export function getSupabaseClient() {

    if (typeof window === "undefined") {
        throw new Error("Realtime client requires a browser");
    }

    if (!supabase) {

        supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
            {
                accessToken: getRealtimeToken
            }
        );

    }

    return supabase;
}