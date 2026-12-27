import { rateLimit } from "express-rate-limit";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 20;

const LIMIT_OPTIONS = {
    windowMs: WINDOW_MS,
    limit: MAX_ATTEMPTS,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: { message: "Preveč poskusov. Poskusi znova pozneje" } },
} as const;

// uspešne prijave se ne štejejo, da ne omejimo uporabnikov za istim naslovom IP
export const loginLimiter = rateLimit({
    ...LIMIT_OPTIONS,
    skipSuccessfulRequests: true,
});

export const registerLimiter = rateLimit(LIMIT_OPTIONS);
