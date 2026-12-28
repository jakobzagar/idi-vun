import { textSchema } from "@idi-vun/shared";
import { z } from "zod";
import { Role } from "../generated/prisma/client.js";
import { paginationSchema } from "./pagination_schema.js";

const MIN_SEARCH_LENGTH = 2;
const MAX_SEARCH_LENGTH = 200;

export const searchUsersSchema = paginationSchema.extend({
    search: textSchema.min(MIN_SEARCH_LENGTH).max(MAX_SEARCH_LENGTH),
});

export type SearchUsersQuery = z.output<typeof searchUsersSchema>;

export const userIdParamsSchema = z.object({
    // male črke, ker id primerjamo z id-jem prijavljenega uporabnika
    id: z.uuid().toLowerCase(),
});

export type UserIdParams = z.output<typeof userIdParamsSchema>;

export const updateRoleSchema = z.object({
    role: z.enum(Role),
});

export type UpdateRoleInput = z.output<typeof updateRoleSchema>;
