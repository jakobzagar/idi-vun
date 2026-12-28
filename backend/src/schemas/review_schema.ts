import { z } from "zod";

export const reviewIdParamsSchema = z.object({
    id: z.uuid(),
});

export type ReviewIdParams = z.output<typeof reviewIdParamsSchema>;
