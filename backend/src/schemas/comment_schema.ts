import { z } from "zod";
import { textSchema } from "./text_schema.js";

const MAX_COMMENT_LENGTH = 1000;

export const commentIdParamsSchema = z.object({
    id: z.uuid(),
});

export type CommentIdParams = z.output<typeof commentIdParamsSchema>;

export const createCommentSchema = z.object({
    content: textSchema.min(1).max(MAX_COMMENT_LENGTH),
});

export type CreateCommentInput = z.output<typeof createCommentSchema>;
