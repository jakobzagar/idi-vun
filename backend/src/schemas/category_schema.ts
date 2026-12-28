import { z } from "zod";

// Ponovljene id-je združi, da jih lahko primerjamo s številom najdenih kategorij.
export function createCategoryIdsSchema(maxCategories: number) {
    return z
        .array(z.uuid().toLowerCase())
        .max(maxCategories)
        .transform((ids) => [...new Set(ids)]);
}
