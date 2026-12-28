import type { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

export const CATEGORY_SELECT = {
    id: true,
    name: true,
    slug: true,
} satisfies Prisma.CategorySelect;

type CategorySummary = Prisma.CategoryGetPayload<{ select: typeof CATEGORY_SELECT }>;

const NAME_COLLATOR = new Intl.Collator("sl");

export async function listCategories() {
    return sortCategories(await prisma.category.findMany({ select: CATEGORY_SELECT }));
}

export function sortCategories(categories: CategorySummary[]) {
    // vrstni red v bazi je odvisen od njenih nastavitev in lahko č, š in ž postavi na konec
    return categories.sort((a, b) => NAME_COLLATOR.compare(a.name, b.name));
}

// Id-ji se ne smejo ponavljati.
export async function categoriesExist(transaction: Prisma.TransactionClient, ids: string[]) {
    const found = await transaction.category.count({ where: { id: { in: ids } } });
    return found === ids.length;
}
