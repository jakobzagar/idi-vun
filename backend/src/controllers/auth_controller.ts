import type { Request, Response } from "express";
import type { RegisterInput } from "../schemas/auth_schema.js";
import { registerUser } from "../services/auth_service.js";

export async function register(
    request: Request<Request["params"], unknown, RegisterInput>,
    response: Response,
) {
    const user = await registerUser(request.body);

    if (!user) {
        response.status(409).json({ error: { message: "Email ali uporabniško ime že obstaja" } });
        return;
    }

    response.status(201).json(user);
}
