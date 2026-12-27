import { z } from "zod";
import { paginationSchema } from "./pagination_schema.js";
import { scoreSchema } from "./score_schema.js";
import { textSchema } from "./text_schema.js";

const MAX_CAPTION_LENGTH = 500;

export const photoIdParamsSchema = z.object({
    id: z.uuid(),
});

export type PhotoIdParams = z.output<typeof photoIdParamsSchema>;

export const createPhotoSchema = z.object({
    // prazen opis shranimo enako kot manjkajočega
    caption: textSchema
        .max(MAX_CAPTION_LENGTH)
        .transform((value) => value || null)
        .optional(),
});

export type CreatePhotoInput = z.output<typeof createPhotoSchema>;

export const listPhotosSchema = paginationSchema.extend({
    sort: z.enum(["newest", "rating"]).default("newest"),
});

export type ListPhotosQuery = z.output<typeof listPhotosSchema>;

export const ratePhotoSchema = z.object({
    score: scoreSchema,
});

export type RatePhotoInput = z.output<typeof ratePhotoSchema>;
