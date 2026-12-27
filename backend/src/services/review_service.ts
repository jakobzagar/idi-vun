import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import type { CreateReviewInput } from "../schemas/review_schema.js";
import { isEventPast } from "./event_service.js";

const REVIEW_SELECT = {
    id: true,
    score: true,
    review: true,
    createdAt: true,
    updatedAt: true,
    user: { select: { id: true, username: true } },
} satisfies Prisma.RatingSelect;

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
