import type { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

export const CATEGORY_SELECT = {
    id: true,
    name: true,
    slug: true,
} satisfies Prisma.CategorySelect;

const NAME_COLLATOR = new Intl.Collator("sl");

export async function listCategories() {
    const categories = await prisma.category.findMany({ select: CATEGORY_SELECT });

    // vrstni red v bazi je odvisen od njenih nastavitev in lahko č, š in ž postavi na konec
    return categories.sort((a, b) => NAME_COLLATOR.compare(a.name, b.name));
}
