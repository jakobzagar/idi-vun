import { z } from "zod";

const MIN_PASSWORD_LENGTH = 8;
// bcrypt upošteva samo prvih 72 bajtov gesla
const MAX_PASSWORD_BYTES = 72;

export const registerSchema = z.object({
    email: z.string().trim().toLowerCase().pipe(z.email()),
    username: z
        .string()
        .regex(/^[A-Za-z0-9_]{3,30}$/, "Dovoljenih je 3 do 30 znakov: črke, številke in podčrtaj"),
    password: z
        .string()
        .min(MIN_PASSWORD_LENGTH)
        .refine(
            (password) => Buffer.byteLength(password, "utf8") <= MAX_PASSWORD_BYTES,
            `Geslo je predolgo (največ ${MAX_PASSWORD_BYTES} bajtov)`,
        ),
});

export type RegisterInput = z.output<typeof registerSchema>;
