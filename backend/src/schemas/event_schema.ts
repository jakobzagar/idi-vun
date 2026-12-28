import {
    isYearAllowed,
    locationTextSchema,
    MAX_LATITUDE,
    MAX_LONGITUDE,
    textSchema,
    YEAR_MESSAGE,
} from "@idi-vun/shared";
import { z } from "zod";
import { paginationSchema } from "./pagination_schema.js";

const MAX_SLUG_LENGTH = 200;
const MAX_SEARCH_LENGTH = 200;

// ostane niz, ker je začetek dneva odvisen od časovnega pasu
const dateSchema = z.iso
    .date({ abort: true })
    .refine((value) => isYearAllowed(Number(value.slice(0, 4))), YEAR_MESSAGE);

const periodSchema = z.object({
    // z.coerce.boolean bi tudi niz "false" pretvoril v true
    past: z
        .enum(["true", "false"])
        .default("false")
        .transform((value) => value === "true"),
});

export type PeriodQuery = z.output<typeof periodSchema>;

export const listMyEventsSchema = paginationSchema.extend(periodSchema.shape);

export const listEventsSchema = listMyEventsSchema
    .extend({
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

export const eventIdParamsSchema = z.object({
    id: z.uuid(),
});

export type EventIdParams = z.output<typeof eventIdParamsSchema>;
