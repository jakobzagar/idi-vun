import { z } from "zod";

const MIN_SCORE = 1;
const MAX_SCORE = 5;

export const photoIdParamsSchema = z.object({
    id: z.uuid(),
});

export type PhotoIdParams = z.output<typeof photoIdParamsSchema>;

export const ratePhotoSchema = z.object({
    score: z.number().int().min(MIN_SCORE).max(MAX_SCORE),
});

export type RatePhotoInput = z.output<typeof ratePhotoSchema>;
