import type { NextFunction, Request, Response } from "express";
import { Role } from "../generated/prisma/client.js";
import { getUserRole } from "../services/user_service.js";

// Uporabi se za authenticate, ki nastavi userId.
export function requireRole(...allowedRoles: Role[]) {
    return async (request: Request, response: Response, next: NextFunction) => {
        // vlogo beremo iz baze in ne iz tokena, da sprememba velja takoj
        const role = request.userId ? await getUserRole(request.userId) : null;

        if (!role) {
            response.status(401).json({ error: { message: "Prijava je potrebna" } });
            return;
        }

        if (!allowedRoles.includes(role)) {
            response.status(403).json({ error: { message: "Za to dejanje nimaš pravic" } });
            return;
        }

        next();
    };
}

// Vsaka vloga je dovoljena; zavrne samo token računa, ki ne obstaja več.
export const requireAccount = requireRole(...Object.values(Role));
