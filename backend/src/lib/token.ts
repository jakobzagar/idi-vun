import { createHash, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { readEnv } from "./env.js";

const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;

// ločeni skrivnosti: refresh tokena ni mogoče uporabiti kot access token
const accessSecret = readEnv("JWT_ACCESS_SECRET");
const refreshSecret = readEnv("JWT_REFRESH_SECRET");

export function createAccessToken(userId: string): string {
  return jwt.sign({}, accessSecret, {
    subject: userId,
    expiresIn: ACCESS_TOKEN_TTL_SECONDS,
  });
}

interface RefreshTokenData {
    userId: string;
    sessionId: string;
    issuedAt: Date;
    // ob zamenjavi je id izpeljan iz prejšnjega tokena, zato ponovljen zahtevek dobi enak token
    tokenId?: string;
}

export function createRefreshToken({
    userId,
    sessionId,
    issuedAt,
    tokenId = randomUUID(),
}: RefreshTokenData): string {
    const issuedAtSeconds = Math.floor(issuedAt.getTime() / 1000);
    return jwt.sign({ sid: sessionId, iat: issuedAtSeconds }, refreshSecret, {
        subject: userId,
        expiresIn: REFRESH_TOKEN_TTL_SECONDS,
        jwtid: tokenId,
    });
}

// V bazi hranimo samo hash, da ukradeni podatki ne omogočajo prijave.
export function hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
}

// Vrne id uporabnika ali null, če je token neveljaven ali potekel.
export function verifyAccessToken(token: string): string | null {
    return verifyToken(token, accessSecret)?.sub ?? null;
}

// Vrne null, če je token neveljaven ali potekel.
export function verifyRefreshToken(token: string) {
    const payload = verifyToken(token, refreshSecret);
    if (!payload?.sub || typeof payload.sid !== "string") {
        return null;
    }
    return { userId: payload.sub, sessionId: payload.sid };
}

function verifyToken(token: string, secret: string): jwt.JwtPayload | null {
    try {
        const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
        return typeof payload === "string" ? null : payload;
    } catch (error) {
        // JsonWebTokenError zajema tudi potekel token, SyntaxError pa vsebino, ki ni JSON
        if (error instanceof jwt.JsonWebTokenError || error instanceof SyntaxError) {
            return null;
        }
        throw error;
    }
}
