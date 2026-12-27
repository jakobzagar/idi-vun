import { z } from "zod";
import { Role } from "../generated/prisma/client.js";

export const userIdParamsSchema = z.object({
    // male črke, ker id primerjamo z id-jem prijavljenega uporabnika
    id: z.uuid().toLowerCase(),
});

export type UserIdParams = z.output<typeof userIdParamsSchema>;

export const updateRoleSchema = z.object({
    role: z.enum(Role),
});

export type UpdateRoleInput = z.output<typeof updateRoleSchema>;
