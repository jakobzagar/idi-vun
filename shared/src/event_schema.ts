import { z } from "zod";
import { createCategoryIdsSchema } from "./category_schema.js";
import { textSchema } from "./text_schema.js";

export const MAX_LATITUDE = 90;
export const MAX_LONGITUDE = 180;

const MAX_LOCATION_TEXT_LENGTH = 200;
const MAX_TITLE_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 5000;
const MAX_CATEGORIES = 20;
const MIN_YEAR = 2000;
const MAX_YEAR = 2100;
export const YEAR_MESSAGE = `Leto mora biti med ${MIN_YEAR} in ${MAX_YEAR}`;

export function isYearAllowed(year: number) {
    return year >= MIN_YEAR && year <= MAX_YEAR;
}

export const locationTextSchema = textSchema.min(1).max(MAX_LOCATION_TEXT_LENGTH);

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
    categoryIds: createCategoryIdsSchema(MAX_CATEGORIES).optional(),
    location: locationSchema.nullable().optional(),
});

export const createEventSchema = eventFieldsSchema;

export type CreateEventInput = z.output<typeof createEventSchema>;

// Konec glede na začetek preveri service, ker je lahko eden od njiju že v bazi.
export const updateEventSchema = eventFieldsSchema
    .partial()
    .refine((fields) => Object.keys(fields).length > 0, "Pošlji vsaj eno polje za spremembo");

export type UpdateEventInput = z.output<typeof updateEventSchema>;
