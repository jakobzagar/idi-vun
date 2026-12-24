import bcrypt from "bcrypt";
import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import type { RegisterInput } from "../schemas/auth_schema.js";

const BCRYPT_COST = 12;

// Vrne null, če email ali uporabniško ime že obstaja.
export async function registerUser({ email, username, password }: RegisterInput) {
    const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

    try {
        return await prisma.user.create({
            data: { email, username, passwordHash },
            // hash gesla ne sme zapustiti servisa
            select: { id: true, email: true, username: true, createdAt: true },
        });
    } catch (error) {
        // P2002: kršena omejitev unikatnosti
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            return null;
        }
        throw error;
    }
}
