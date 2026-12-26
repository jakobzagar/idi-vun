import { z } from "zod";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
// brez omejitve bi preveliko število povzročilo napako v bazi
const MAX_PAGE = 1_000_000;

export const listEventsSchema = z.object({
    page: z.coerce.number().int().min(1).max(MAX_PAGE).default(1),
    limit: z.coerce.number().int().min(1).max(MAX_LIMIT).default(DEFAULT_LIMIT),
    // z.coerce.boolean bi tudi niz "false" pretvoril v true
    past: z
        .enum(["true", "false"])
        .default("false")
        .transform((value) => value === "true"),
});

export type ListEventsQuery = z.output<typeof listEventsSchema>;
