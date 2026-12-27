import { Prisma, Role } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import type { PaginationQuery } from "../schemas/pagination_schema.js";
import type { CreateReviewInput, UpdateReviewInput } from "../schemas/review_schema.js";
import { isEventPast } from "./event_service.js";
import { getUserRole } from "./user_service.js";

const REVIEW_SELECT = {
    id: true,
    score: true,
    review: true,
    createdAt: true,
    updatedAt: true,
    user: { select: { id: true, username: true } },
} satisfies Prisma.RatingSelect;

// Vrne null, če dogodek ne obstaja.
export async function listReviews(eventId: string, { page, limit }: PaginationQuery) {
    const [event, reviews, summary] = await prisma.$transaction([
        prisma.event.findUnique({ where: { id: eventId }, select: { id: true } }),
        prisma.rating.findMany({
            where: { eventId },
            select: REVIEW_SELECT,
            // id določi vrstni red ob enakem času
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.rating.aggregate({
            where: { eventId },
            _avg: { score: true },
            _count: { _all: true },
        }),
    ]);

    if (!event) {
        return null;
    }

    return {
        reviews,
        averageRating: summary._avg.score,
        page,
        limit,
        total: summary._count._all,
    };
}

export async function createReview(
    userId: string,
    eventId: string,
    { score, review = null }: CreateReviewInput,
) {
    const event = await prisma.event.findUnique({
        where: { id: eventId },
        select: { startAt: true, endAt: true },
    });
    if (!event) {
        return "event_not_found";
    }
    if (!isEventPast(event)) {
        return "event_not_past";
    }

    try {
        return await prisma.rating.create({
            data: { userId, eventId, score, review },
            select: REVIEW_SELECT,
        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            // P2002: uporabnik ima na dogodku lahko samo eno oceno
            if (error.code === "P2002") {
                return "already_reviewed";
            }
            // P2003: dogodek je bil medtem izbrisan
            if (error.code === "P2003") {
                return "event_not_found";
            }
        }
        throw error;
    }
}

// Dovoljeno je samo avtorju ocene.
export async function updateReview(userId: string, id: string, input: UpdateReviewInput) {
    const existing = await prisma.rating.findUnique({ where: { id }, select: { userId: true } });
    if (!existing) {
        return "review_not_found";
    }
    if (existing.userId !== userId) {
        return "forbidden";
    }

    try {
        return await prisma.rating.update({ where: { id }, data: input, select: REVIEW_SELECT });
    } catch (error) {
        // P2025: ocena je bila medtem izbrisana
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            return "review_not_found";
        }
        throw error;
    }
}

export type ReviewDeletion = "deleted" | "forbidden" | "review_not_found";

// Dovoljeno je avtorju ocene in adminu.
export async function deleteReview(userId: string, id: string): Promise<ReviewDeletion> {
    const review = await prisma.rating.findUnique({ where: { id }, select: { userId: true } });
    if (!review) {
        return "review_not_found";
    }
    if (review.userId !== userId && (await getUserRole(userId)) !== Role.ADMIN) {
        return "forbidden";
    }

    // deleteMany ne vrže napake, če je oceno medtem izbrisal nekdo drug
    const { count } = await prisma.rating.deleteMany({ where: { id } });
    return count === 0 ? "review_not_found" : "deleted";
}
