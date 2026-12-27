import { z } from "zod";

// PostgreSQL v besedilu ne sprejme ničelnega znaka
export const textSchema = z
    .string()
    .trim()
    .refine((value) => !value.includes("\0"), "Besedilo vsebuje nedovoljen znak");
