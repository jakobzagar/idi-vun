import type { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import type { ListEventsQuery } from "../schemas/event_schema.js";

const EVENT_LIST_SELECT = {
    id: true,
    title: true,
    startAt: true,
    endAt: true,
    location: { select: { id: true, name: true, address: true, city: true } },
    categories: {
        select: { category: { select: { id: true, name: true, slug: true } } },
        orderBy: { category: { name: "asc" } },
    },
} satisfies Prisma.EventSelect;

export async function listEvents({ page, limit, past }: ListEventsQuery) {
    const where = createPeriodFilter(past, new Date());

    const [events, total] = await prisma.$transaction([
        prisma.event.findMany({
            where,
            select: EVENT_LIST_SELECT,
            // najprej najbližji: pri preteklih je to zadnji; id določi vrstni red ob enakem začetku
            orderBy: [{ startAt: past ? "desc" : "asc" }, { id: "asc" }],
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.event.count({ where }),
    ]);

    return {
        events: events.map((event) => ({
            ...event,
            categories: event.categories.map(({ category }) => category),
        })),
        page,
        limit,
        total,
    };
}

// Dogodek je pretekel, ko se konča; brez podanega konca šteje začetek.
function createPeriodFilter(past: boolean, now: Date): Prisma.EventWhereInput {
    const boundary = past ? { lt: now } : { gte: now };
    return { OR: [{ endAt: boundary }, { endAt: null, startAt: boundary }] };
}

// Vrne null, če dogodek ne obstaja.
export async function getEventCreator(id: string) {
    return prisma.event.findUnique({ where: { id }, select: { createdById: true } });
}
