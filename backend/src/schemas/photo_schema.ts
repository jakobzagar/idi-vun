import { z } from "zod";
import { paginationSchema } from "./pagination_schema.js";
import { scoreSchema } from "./score_schema.js";

export const photoIdParamsSchema = z.object({
    id: z.uuid(),
});

export type PhotoIdParams = z.output<typeof photoIdParamsSchema>;

export const listPhotosSchema = paginationSchema.extend({
    sort: z.enum(["newest", "rating"]).default("newest"),
});

export type ListPhotosQuery = z.output<typeof listPhotosSchema>;

export const ratePhotoSchema = z.object({
    score: scoreSchema,
});

export type RatePhotoInput = z.output<typeof ratePhotoSchema>;
