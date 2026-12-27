import type { Request, Response } from "express";
import type { UpdateRoleInput, UserIdParams } from "../schemas/user_schema.js";
import { updateUserRole } from "../services/user_service.js";

export async function updateRole(
    request: Request<UserIdParams, unknown, UpdateRoleInput>,
    response: Response,
) {
    // admin si ne more odvzeti vloge, sicer bi lahko ostali brez admina
    if (request.params.id === request.userId) {
        response.status(403).json({ error: { message: "Svoje vloge ne moreš spremeniti" } });
        return;
    }

    const user = await updateUserRole(request.params.id, request.body.role);

    if (!user) {
        response.status(404).json({ error: { message: "Uporabnik ne obstaja" } });
        return;
    }

    response.json(user);
}
