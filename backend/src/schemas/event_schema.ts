import { z } from "zod";

const MAX_LATITUDE = 90;
const MAX_LONGITUDE = 180;

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
// brez omejitve bi preveliko število povzročilo napako v bazi
const MAX_PAGE = 1_000_000;

const MAX_LOCATION_TEXT_LENGTH = 200;
const MAX_SLUG_LENGTH = 200;
const MAX_SEARCH_LENGTH = 200;
const MIN_YEAR = 2000;
const MAX_YEAR = 2100;
const YEAR_MESSAGE = `Leto mora biti med ${MIN_YEAR} in ${MAX_YEAR}`;

function isYearAllowed(year: number) {
    return year >= MIN_YEAR && year <= MAX_YEAR;
}

// PostgreSQL v besedilu ne sprejme ničelnega znaka
const textSchema = z
    .string()
    .trim()
    .refine((value) => !value.includes("\0"), "Besedilo vsebuje nedovoljen znak");
const locationTextSchema = textSchema.min(1).max(MAX_LOCATION_TEXT_LENGTH);
// ostane niz, ker je začetek dneva odvisen od časovnega pasu
const dateSchema = z.iso
    .date({ abort: true })
    .refine((value) => isYearAllowed(Number(value.slice(0, 4))), YEAR_MESSAGE);

export const listEventsSchema = z
    .object({
        page: z.coerce.number().int().min(1).max(MAX_PAGE).default(1),
        limit: z.coerce.number().int().min(1).max(MAX_LIMIT).default(DEFAULT_LIMIT),
        // z.coerce.boolean bi tudi niz "false" pretvoril v true
        past: z
            .enum(["true", "false"])
            .default("false")
            .transform((value) => value === "true"),
        city: locationTextSchema.optional(),
        from: dateSchema.optional(),
        to: dateSchema.optional(),
        category: textSchema.min(1).max(MAX_SLUG_LENGTH).optional(),
        search: textSchema.min(1).max(MAX_SEARCH_LENGTH).optional(),
    })
    // datuma v obliki LLLL-MM-DD lahko primerjamo kot niza
    .refine(({ from, to }) => !from || !to || from <= to, {
        path: ["to"],
        message: "to ne sme biti pred from",
    });

export type ListEventsQuery = z.output<typeof listEventsSchema>;

function createCoordinateSchema(limit: number) {
    // min(1), ker bi se prazen niz pretvoril v 0
    return z.string().trim().min(1).transform(Number).pipe(z.number().min(-limit).max(limit));
}

export const mapEventsSchema = z
    .object({
        minLat: createCoordinateSchema(MAX_LATITUDE),
        maxLat: createCoordinateSchema(MAX_LATITUDE),
        minLng: createCoordinateSchema(MAX_LONGITUDE),
        maxLng: createCoordinateSchema(MAX_LONGITUDE),
    })
    .refine(({ minLat, maxLat }) => minLat <= maxLat, {
        path: ["maxLat"],
        message: "maxLat ne sme biti manjši od minLat",
    })
    .refine(({ minLng, maxLng }) => minLng <= maxLng, {
        path: ["maxLng"],
        message: "maxLng ne sme biti manjši od minLng",
    });

export type MapEventsQuery = z.output<typeof mapEventsSchema>;

const MAX_TITLE_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 5000;
const MAX_CATEGORIES = 20;

// brez omejitve bi skrajni datumi povzročili napako v bazi ali se vrnili kot null
const dateTimeSchema = z.iso
    .datetime({ offset: true })
    .transform((value) => new Date(value))
    .refine((date) => isYearAllowed(date.getUTCFullYear()), YEAR_MESSAGE);

const locationSchema = z
    .object({
        name: locationTextSchema,
        address: locationTextSchema.nullable().optional(),
        city: locationTextSchema,
        latitude: z.number().min(-MAX_LATITUDE).max(MAX_LATITUDE).nullable().optional(),
        longitude: z.number().min(-MAX_LONGITUDE).max(MAX_LONGITUDE).nullable().optional(),
    })
    .refine(
        ({ latitude, longitude }) => (latitude == null) === (longitude == null),
        "Podani morata biti obe koordinati ali nobena",
    );

// Pravila za polja dogodka, skupna ustvarjanju in urejanju.
const eventFieldsSchema = z.object({
    title: textSchema.min(1).max(MAX_TITLE_LENGTH),
    // prazen opis shranimo enako kot manjkajočega
    description: textSchema
        .max(MAX_DESCRIPTION_LENGTH)
        .transform((value) => value || null)
        .nullable()
        .optional(),
    startAt: dateTimeSchema,
    endAt: dateTimeSchema.nullable().optional(),
    categoryIds: z
        .array(z.uuid().toLowerCase())
        .max(MAX_CATEGORIES)
        .transform((ids) => [...new Set(ids)])
        .optional(),
    location: locationSchema.nullable().optional(),
});

export const createEventSchema = eventFieldsSchema;

export type CreateEventInput = z.output<typeof createEventSchema>;

// Konec glede na začetek preveri service, ker je lahko eden od njiju že v bazi.
export const updateEventSchema = eventFieldsSchema
    .partial()
    .refine((fields) => Object.keys(fields).length > 0, "Pošlji vsaj eno polje za spremembo");

export type UpdateEventInput = z.output<typeof updateEventSchema>;

export const eventIdParamsSchema = z.object({
    id: z.uuid(),
});

export type EventIdParams = z.output<typeof eventIdParamsSchema>;
