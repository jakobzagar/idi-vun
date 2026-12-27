import { AttendanceStatus, type Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import type { PeriodQuery } from "../schemas/event_schema.js";
import type { PaginationQuery } from "../schemas/pagination_schema.js";
import {
    createPeriodFilter,
    createPeriodOrder,
    EVENT_LIST_SELECT,
    flattenCategories,
} from "./event_service.js";

export type AttendanceChange = "saved" | "event_not_found" | "event_past";

export async function setAttendance(
    userId: string,
    eventId: string,
    status: AttendanceStatus,
): Promise<AttendanceChange> {
    const problem = await findChangeProblem(eventId);
    if (problem) {
        return problem;
    }

    await prisma.attendance.upsert({
        where: { userId_eventId: { userId, eventId } },
        create: { userId, eventId, status },
        update: { status },
    });
    return "saved";
}

// Uspe tudi, če udeležbe ni bilo.
export async function cancelAttendance(userId: string, eventId: string): Promise<AttendanceChange> {
    const problem = await findChangeProblem(eventId);
    if (problem) {
        return problem;
    }

    await prisma.attendance.deleteMany({ where: { userId, eventId } });
    return "saved";
}

// Vrne null, če se udeležba na dogodku lahko spremeni.
async function findChangeProblem(eventId: string) {
    const event = await prisma.event.findUnique({
        where: { id: eventId },
        select: { startAt: true, endAt: true },
    });
    if (!event) {
        return "event_not_found";
    }

    // enako pravilo kot pri seznamu dogodkov: brez podanega konca šteje začetek
    return (event.endAt ?? event.startAt) < new Date() ? "event_past" : null;
}

// Vrne null, če dogodek ne obstaja.
export async function listAttendees(eventId: string, { page, limit }: PaginationQuery) {
    const [event, attendances, groups] = await prisma.$transaction([
        prisma.event.findUnique({ where: { id: eventId }, select: { id: true } }),
        prisma.attendance.findMany({
            where: { eventId },
            select: { status: true, user: { select: { id: true, username: true } } },
            // id določi vrstni red ob enakem času
            orderBy: [{ createdAt: "asc" }, { id: "asc" }],
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.attendance.groupBy({
            by: ["status"],
            where: { eventId },
            orderBy: { status: "asc" },
            _count: { _all: true },
        }),
    ]);

    if (!event) {
        return null;
    }

    // baza vrne samo zastopane statuse, zato ostale dopolnimo z 0
    const counts = Object.fromEntries(
        Object.values(AttendanceStatus).map((status) => [status, 0]),
    ) as Record<AttendanceStatus, number>;
    let total = 0;
    for (const { status, _count } of groups) {
        // tip v transakciji dopušča tudi odgovor brez štetja
        const count = typeof _count === "object" ? (_count._all ?? 0) : 0;
        counts[status] = count;
        total += count;
    }

    return {
        attendees: attendances.map(({ user, status }) => ({ ...user, status })),
        counts,
        page,
        limit,
        total,
    };
}

// Dogodkov, ki jih je uporabnik zavrnil, ne vrne.
export async function listAttendedEvents(
    userId: string,
    { page, limit, past }: PaginationQuery & PeriodQuery,
) {
    const where: Prisma.EventWhereInput = {
        ...createPeriodFilter(past, new Date()),
        attendances: { some: { userId, status: { not: AttendanceStatus.NOT_GOING } } },
    };

    const [events, total] = await prisma.$transaction([
        prisma.event.findMany({
            where,
            select: {
                ...EVENT_LIST_SELECT,
                attendances: { where: { userId }, select: { status: true } },
            },
            orderBy: createPeriodOrder(past),
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.event.count({ where }),
    ]);

    return {
        events: events.map(({ attendances, ...event }) => ({
            ...flattenCategories(event),
            // uporabnik ima na dogodku največ eno udeležbo
            status: attendances[0]?.status,
        })),
        page,
        limit,
        total,
    };
}
