import { z } from "zod";
import { scoreSchema } from "./score_schema.js";
import { textSchema } from "./text_schema.js";

const MAX_REVIEW_LENGTH = 2000;

export const reviewIdParamsSchema = z.object({
    id: z.uuid(),
});

export type ReviewIdParams = z.output<typeof reviewIdParamsSchema>;

export const createReviewSchema = z.object({
    score: scoreSchema,
    // prazno besedilo shranimo enako kot manjkajoče
    review: textSchema
        .max(MAX_REVIEW_LENGTH)
        .transform((value) => value || null)
        .nullable()
        .optional(),
});

export type CreateReviewInput = z.output<typeof createReviewSchema>;

export const updateReviewSchema = createReviewSchema
    .partial()
    .refine((fields) => Object.keys(fields).length > 0, "Pošlji vsaj eno polje za spremembo");

export type UpdateReviewInput = z.output<typeof updateReviewSchema>;
