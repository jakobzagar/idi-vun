import type { Response } from "express";

export function sendUnauthorized(response: Response) {
    response.status(401).json({ error: { message: "Prijava je potrebna" } });
}

export function sendForbidden(response: Response) {
    response.status(403).json({ error: { message: "Za to dejanje nimaš pravic" } });
}
