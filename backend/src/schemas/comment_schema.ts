import { z } from "zod";

export const commentIdParamsSchema = z.object({
    id: z.uuid(),
});

export type CommentIdParams = z.output<typeof commentIdParamsSchema>;
