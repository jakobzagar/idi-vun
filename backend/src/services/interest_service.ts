import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import type { PaginationQuery } from "../schemas/pagination_schema.js";
import { categoriesExist, CATEGORY_SELECT, sortCategories } from "./category_service.js";

interface SimilarUser {
    id: string;
    username: string;
    avatarUrl: string | null;
    commonCategoryCount: number;
}

export async function listInterests(userId: string) {
    const categories = await prisma.category.findMany({
        where: { interestedUsers: { some: { userId } } },
        select: CATEGORY_SELECT,
    });
    return sortCategories(categories);
}

// Zamenja celoten izbor. Če uporabnik ali katera od kategorij ne obstaja, ne spremeni ničesar.
export async function replaceInterests(userId: string, categoryIds: string[]) {
    try {
        return await prisma.$transaction(async (transaction) => {
            // zaklep, da se sočasni zamenjavi ne združita v skupen izbor
            const users = await transaction.$queryRaw<{ id: string }[]>`
                SELECT "id" FROM "User" WHERE "id" = ${userId}::uuid FOR UPDATE`;
            if (users.length === 0) {
                return "user_not_found";
            }

            if (!(await categoriesExist(transaction, categoryIds))) {
                return "category_not_found";
            }

            await transaction.userInterest.deleteMany({ where: { userId } });
            await transaction.userInterest.createMany({
                data: categoryIds.map((categoryId) => ({ userId, categoryId })),
            });

            const categories = await transaction.category.findMany({
                where: { id: { in: categoryIds } },
                select: CATEGORY_SELECT,
            });
            return sortCategories(categories);
        });
    } catch (error) {
        // P2003: kategorija je bila izbrisana po preverjanju; uporabnika varuje zaklep
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
            return "category_not_found";
        }
        throw error;
    }
}

// Vrne druge uporabnike z vsaj eno skupno kategorijo, najprej tiste z največ skupnimi.
export async function listSimilarUsers(userId: string, { page, limit }: PaginationQuery) {
    const [users, total] = await prisma.$transaction([
        // Prisma ne zna razvrščati po številu samo skupnih kategorij
        prisma.$queryRaw<SimilarUser[]>`
            SELECT u."id", u."username", u."avatarUrl", COUNT(*)::int AS "commonCategoryCount"
            FROM "UserInterest" mine
            JOIN "UserInterest" other
                ON other."categoryId" = mine."categoryId" AND other."userId" <> mine."userId"
            JOIN "User" u ON u."id" = other."userId"
            WHERE mine."userId" = ${userId}::uuid
            GROUP BY u."id"
            ORDER BY "commonCategoryCount" DESC, u."username" ASC
            LIMIT ${limit} OFFSET ${(page - 1) * limit}`,
        prisma.user.count({
            where: {
                id: { not: userId },
                interests: { some: { category: { interestedUsers: { some: { userId } } } } },
            },
        }),
    ]);

    return { users, page, limit, total };
}
