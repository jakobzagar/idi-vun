import { z } from "zod";
import { createCategoryIdsSchema } from "./category_schema.js";

const MAX_INTERESTS = 100;

export const setInterestsSchema = z.object({
    // prazen seznam je dovoljen in izbriše vse interese
    categoryIds: createCategoryIdsSchema(MAX_INTERESTS),
});

export type SetInterestsInput = z.output<typeof setInterestsSchema>;
