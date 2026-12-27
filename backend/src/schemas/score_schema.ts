import { z } from "zod";

const MIN_SCORE = 1;
const MAX_SCORE = 5;

export const scoreSchema = z.number().int().min(MIN_SCORE).max(MAX_SCORE);
