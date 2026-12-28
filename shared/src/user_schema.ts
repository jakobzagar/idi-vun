import { z } from "zod";
import { usernameSchema } from "./auth_schema.js";

export const updateProfileSchema = z
    .object({
        username: usernameSchema,
    })
    .partial()
    .refine((fields) => Object.keys(fields).length > 0, "Pošlji vsaj eno polje za spremembo");

export type UpdateProfileInput = z.output<typeof updateProfileSchema>;
