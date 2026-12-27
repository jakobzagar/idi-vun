import { z } from "zod";
import { Role } from "../generated/prisma/client.js";
import { usernameSchema } from "./auth_schema.js";

export const userIdParamsSchema = z.object({
    // male črke, ker id primerjamo z id-jem prijavljenega uporabnika
    id: z.uuid().toLowerCase(),
});

export type UserIdParams = z.output<typeof userIdParamsSchema>;

export const updateRoleSchema = z.object({
    role: z.enum(Role),
});

export type UpdateRoleInput = z.output<typeof updateRoleSchema>;

export const updateProfileSchema = z
    .object({
        username: usernameSchema,
    })
    .partial()
    .refine((fields) => Object.keys(fields).length > 0, "Pošlji vsaj eno polje za spremembo");

export type UpdateProfileInput = z.output<typeof updateProfileSchema>;
