import "server-only";

import { SignJWT, importJWK, type JWK } from "jose";
import { z } from "zod";


// ================= GENERATE REALTIME TOKEN =================

export async function generateRealtimeToken(
    userId: string
): Promise<string> {

    // ================= VALIDATE USER ID =================

    z.string().uuid().parse(userId);


    // ================= ENVIRONMENT VARIABLES =================

    const privateJwk = process.env.SUPABASE_JWT_PRIVATE_KEY;
    const keyId = process.env.SUPABASE_JWT_KEY_ID?.trim();

    if (!privateJwk || !keyId) {

        throw new Error(
            "Missing Supabase JWT configuration"
        );

    }


    // ================= PARSE PRIVATE JWK =================

    let jwk: JWK;

    try {

        jwk = JSON.parse(privateJwk.trim());

    } catch {

        throw new Error(
            "SUPABASE_JWT_PRIVATE_KEY contains invalid JSON"
        );

    }


    // ================= VALIDATE SIGNING KEY =================

    if (
        !jwk ||
        Array.isArray(jwk) ||
        jwk.kty !== "EC" ||
        jwk.crv !== "P-256" ||
        !jwk.d ||
        !jwk.x ||
        !jwk.y ||
        jwk.kid !== keyId
    ) {

        throw new Error(
            "Invalid Supabase JWT signing key"
        );

    }


    // ================= VALIDATE KEY USAGE =================

    if (jwk.use && jwk.use !== "sig") {

        throw new Error(
            "JWK is not intended for signature operations"
        );

    }

    if (jwk.alg && jwk.alg !== "ES256") {

        throw new Error(
            "Invalid JWK signing algorithm"
        );

    }

    if (
        jwk.key_ops !== undefined &&
        (
            !Array.isArray(jwk.key_ops) ||
            !jwk.key_ops.includes("sign")
        )
    ) {

        throw new Error(
            "JWK does not permit signing operations"
        );

    }


    // ================= IMPORT PRIVATE KEY =================

    const signingJwk: JWK = {
        ...jwk,
        key_ops: ["sign"]
    };

    const privateKey = await importJWK(
        signingJwk,
        "ES256"
    );


    // ================= GENERATE JWT =================

    const token = await new SignJWT({
        role: "authenticated"
    })
        .setProtectedHeader({
            alg: "ES256",
            kid: keyId,
            typ: "JWT"
        })
        .setSubject(userId)
        .setAudience("authenticated")
        .setIssuedAt()
        .setExpirationTime("10m")
        .sign(privateKey);


    // ================= RETURN TOKEN =================

    return token;
}