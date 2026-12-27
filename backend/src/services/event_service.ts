import type { Prisma } from "../generated/prisma/client.js";
import { getStartOfLocalDay } from "../lib/local_date.js";
import { deletePhotoFiles } from "../lib/photo_storage.js";
import { prisma } from "../lib/prisma.js";
import type {
    CreateEventInput,
    ListEventsQuery,
    MapEventsQuery,
    UpdateEventInput,
} from "../schemas/event_schema.js";
import { CATEGORY_SELECT } from "./category_service.js";

const MAX_MAP_EVENTS = 500;

const CATEGORIES_SELECT = {
    select: { category: { select: CATEGORY_SELECT } },
    orderBy: { category: { name: "asc" } },
} satisfies Prisma.Event$categoriesArgs;

export const EVENT_LIST_SELECT = {
    id: true,
    title: true,
    startAt: true,
    endAt: true,
    location: { select: { id: true, name: true, address: true, city: true } },
    categories: CATEGORIES_SELECT,
} satisfies Prisma.EventSelect;

const EVENT_DETAILS_SELECT = {
    id: true,
    title: true,
    description: true,
    startAt: true,
    endAt: true,
    createdAt: true,
    updatedAt: true,
    location: {
        select: {
            id: true,
            name: true,
            address: true,
            city: true,
            latitude: true,
            longitude: true,
        },
    },
    categories: CATEGORIES_SELECT,
    creator: { select: { id: true, username: true } },
} satisfies Prisma.EventSelect;

export async function listEvents({ page, limit, past, ...filters }: ListEventsQuery) {
    const where = { AND: [createPeriodFilter(past, new Date()), ...createListFilters(filters)] };

    const [events, total] = await prisma.$transaction([
        prisma.event.findMany({
            where,
            select: EVENT_LIST_SELECT,
            orderBy: createPeriodOrder(past),
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.event.count({ where }),
    ]);

    return {
        events: events.map(flattenCategories),
        page,
        limit,
        total,
    };
}

export async function listMapEvents({ minLat, maxLat, minLng, maxLng }: MapEventsQuery) {
    const events = await prisma.event.findMany({
        where: {
            ...createPeriodFilter(false, new Date()),
            // pogoj izloči tudi dogodke brez lokacije ali koordinat
            location: {
                latitude: { gte: minLat, lte: maxLat },
                longitude: { gte: minLng, lte: maxLng },
            },
        },
        select: {
            id: true,
            title: true,
            startAt: true,
            location: { select: { latitude: true, longitude: true } },
        },
        // ob preseženi omejitvi ostanejo najbližji dogodki
        orderBy: [{ startAt: "asc" }, { id: "asc" }],
        take: MAX_MAP_EVENTS,
    });

    return events.map(({ location, ...event }) => ({ ...event, ...location }));
}

// Dogodek je pretekel, ko se konča; brez podanega konca šteje začetek.
export function createPeriodFilter(past: boolean, now: Date): Prisma.EventWhereInput {
    const boundary = past ? { lt: now } : { gte: now };
    return { OR: [{ endAt: boundary }, { endAt: null, startAt: boundary }] };
}

// Enako pravilo kot createPeriodFilter, za že prebran dogodek.
export function isEventPast({ startAt, endAt }: { startAt: Date; endAt: Date | null }) {
    return (endAt ?? startAt) < new Date();
}

// Najprej najbližji: pri preteklih je to zadnji. Id določi vrstni red ob enakem začetku.
export function createPeriodOrder(past: boolean): Prisma.EventOrderByWithRelationInput[] {
    return [{ startAt: past ? "desc" : "asc" }, { id: "asc" }];
}

// Vrne pogoj za vsak podan filter; dogodek mora ustrezati vsem.
function createListFilters({
    city,
    from,
    to,
    category,
    search,
}: Omit<ListEventsQuery, "page" | "limit" | "past">): Prisma.EventWhereInput[] {
    const filters: Prisma.EventWhereInput[] = [];

    if (city) {
        filters.push({ location: { city: { equals: escapeLike(city), mode: "insensitive" } } });
    }
    if (from) {
        filters.push({ startAt: { gte: getStartOfLocalDay(from) } });
    }
    if (to) {
        // do začetka naslednjega dne, da je dan to vključen v celoti
        filters.push({ startAt: { lt: getStartOfLocalDay(to, 1) } });
    }
    if (category) {
        filters.push({ categories: { some: { category: { slug: category } } } });
    }
    if (search) {
        const contains = { contains: escapeLike(search), mode: "insensitive" } as const;
        filters.push({ OR: [{ title: contains }, { description: contains }] });
    }

    return filters;
}

// Prisma pri mode: "insensitive" uporabi ILIKE in znakov %, _ in \ ne ubeži sama.
function escapeLike(value: string) {
    return value.replace(/[\\%_]/g, "\\$&");
}

// Izpusti vmesno tabelo, da odgovor vsebuje samo kategorije.
export function flattenCategories<Category, Event extends { categories: { category: Category }[] }>(
    event: Event,
) {
    return { ...event, categories: event.categories.map(({ category }) => category) };
}

// Vrne null, če dogodek ne obstaja.
export async function getEventDetails(id: string) {
    const event = await prisma.event.findUnique({ where: { id }, select: EVENT_DETAILS_SELECT });
    return event && flattenCategories(event);
}

// Vrne null, če dogodek ne obstaja.
export async function getEventCreator(id: string) {
    return prisma.event.findUnique({ where: { id }, select: { createdById: true } });
}

// Vrne invalidField, če je konec pred začetkom ali kategorija ne obstaja.
export async function createEvent(creatorId: string, input: CreateEventInput) {
    const { categoryIds = [], location, ...fields } = input;

    return prisma.$transaction(async (transaction) => {
        const invalid = await findInvalidField(transaction, { ...fields, categoryIds });
        if (invalid) {
            return invalid;
        }

        const data: Prisma.EventCreateInput = {
            ...fields,
            creator: { connect: { id: creatorId } },
            categories: { create: createCategoryLinks(categoryIds) },
        };
        if (location) {
            data.location = { create: location };
        }

        const event = await transaction.event.create({ data, select: EVENT_DETAILS_SELECT });
        return { event: flattenCategories(event) };
    });
}

// Vrne null, če dogodek ne obstaja, in invalidField, če podatki niso skladni z bazo.
export async function updateEvent(id: string, input: UpdateEventInput) {
    const { categoryIds, location, ...fields } = input;

    return prisma.$transaction(async (transaction) => {
        const current = await transaction.event.findUnique({
            where: { id },
            select: { startAt: true, endAt: true, locationId: true },
        });
        if (!current) {
            return null;
        }

        const startAt = fields.startAt ?? current.startAt;
        const endAt = fields.endAt === undefined ? current.endAt : fields.endAt;
        const invalid = await findInvalidField(transaction, { startAt, endAt, categoryIds });
        if (invalid) {
            return invalid;
        }

        const data: Prisma.EventUpdateInput = { ...fields };
        if (categoryIds) {
            data.categories = {
                deleteMany: {},
                create: createCategoryLinks(categoryIds),
            };
        }
        // staro lokacijo lahko uporablja tudi drug dogodek, zato je ne spreminjamo
        if (location !== undefined) {
            data.location = location ? { create: location } : { disconnect: true };
        }

        const event = await transaction.event.update({
            where: { id },
            data,
            select: EVENT_DETAILS_SELECT,
        });
        if (location !== undefined) {
            await deleteUnusedLocation(transaction, current.locationId);
        }

        return { event: flattenCategories(event) };
    });
}

interface EventConsistencyFields {
    startAt: Date;
    endAt?: Date | null | undefined;
    categoryIds?: string[] | undefined;
}

// Pravila, skupna ustvarjanju in urejanju, ki jih shema ne more preveriti. Vrne null, če so izpolnjena.
async function findInvalidField(
    transaction: Prisma.TransactionClient,
    { startAt, endAt, categoryIds }: EventConsistencyFields,
) {
    if (endAt && endAt < startAt) {
        return { invalidField: "endAt", message: "Konec ne sme biti pred začetkom" };
    }

    if (categoryIds?.length) {
        const found = await transaction.category.count({ where: { id: { in: categoryIds } } });
        if (found !== categoryIds.length) {
            return { invalidField: "categoryIds", message: "Kategorija ne obstaja" };
        }
    }

    return null;
}

function createCategoryLinks(categoryIds: string[]) {
    return categoryIds.map((categoryId) => ({ category: { connect: { id: categoryId } } }));
}

// Izbriše dogodek in datoteke njegovih fotografij. Vrne false, če dogodek ne obstaja.
export async function deleteEvent(id: string): Promise<boolean> {
    const event = await prisma.$transaction(async (transaction) => {
        const existing = await transaction.event.findUnique({
            where: { id },
            select: { locationId: true, photos: { select: { imageUrl: true } } },
        });
        // deleteMany ne vrže napake, če je dogodek medtem izbrisal nekdo drug
        const { count } = await transaction.event.deleteMany({ where: { id } });
        if (!existing || count === 0) {
            return null;
        }

        await deleteUnusedLocation(transaction, existing.locationId);
        return existing;
    });

    if (!event) {
        return false;
    }

    // šele po potrjeni transakciji, sicer bi ob napaki ostali zapisi brez datotek
    await deletePhotoFiles(event.photos.map(({ imageUrl }) => imageUrl));
    return true;
}

async function deleteUnusedLocation(
    transaction: Prisma.TransactionClient,
    locationId: string | null,
) {
    if (locationId) {
        await transaction.location.deleteMany({
            where: { id: locationId, events: { none: {} } },
        });
    }
}
