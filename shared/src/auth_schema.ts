import { z } from "zod";

const MIN_PASSWORD_LENGTH = 8;
// bcrypt upošteva samo prvih 72 bajtov gesla
const MAX_PASSWORD_BYTES = 72;
const emailSchema = z.string().trim().toLowerCase().pipe(z.email());
const newPasswordSchema = z
    .string()
    .min(MIN_PASSWORD_LENGTH)
    .refine(
        (password) => new TextEncoder().encode(password).length <= MAX_PASSWORD_BYTES,
        `Geslo je predolgo (največ ${MAX_PASSWORD_BYTES} bajtov)`,
    );

export const usernameSchema = z
    .string()
    .regex(/^[A-Za-z0-9_]{3,30}$/, "Dovoljenih je 3 do 30 znakov: črke, številke in podčrtaj");

export const registerSchema = z.object({
    email: emailSchema,
    username: usernameSchema,
    password: newPasswordSchema,
});

export type RegisterInput = z.output<typeof registerSchema>;

// pravila za dolžino gesla veljajo samo pri nastavitvi novega gesla
export const loginSchema = z.object({
    email: emailSchema,
    password: z.string().min(1),
});

export type LoginInput = z.output<typeof loginSchema>;

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1),
    newPassword: newPasswordSchema,
});

export type ChangePasswordInput = z.output<typeof changePasswordSchema>;
