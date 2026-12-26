import type { NextFunction, Request, Response } from "express";
import { Role } from "../generated/prisma/client.js";
import type { EventIdParams } from "../schemas/event_schema.js";
import { getEventCreator } from "../services/event_service.js";
import { getUserRole } from "../services/user_service.js";

// Spusti naprej avtorja dogodka in admina. Uporabi se za authenticate in validate.
export async function requireEventEditor(
    request: Request<EventIdParams>,
    response: Response,
    next: NextFunction,
) {
    const role = request.userId ? await getUserRole(request.userId) : null;

    if (!role) {
        response.status(401).json({ error: { message: "Prijava je potrebna" } });
        return;
    }

    const event = await getEventCreator(request.params.id);

    if (!event) {
        response.status(404).json({ error: { message: "Dogodek ne obstaja" } });
        return;
    }

    if (role !== Role.ADMIN && event.createdById !== request.userId) {
        response.status(403).json({ error: { message: "Za to dejanje nimaš pravic" } });
        return;
    }

    next();
}
