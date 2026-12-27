import bcrypt from "bcrypt";
import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { createAccessToken, createRefreshToken } from "../lib/token.js";
import type { LoginInput, RegisterInput } from "../schemas/auth_schema.js";

const BCRYPT_COST = 12;
// nadomestni hash, da prijava z neobstoječim emailom traja enako dolgo
const DUMMY_PASSWORD_HASH = await bcrypt.hash("dummy-password", BCRYPT_COST);

// hash gesla ne sme zapustiti servisa
const PUBLIC_USER_SELECT = {
    id: true,
    email: true,
    username: true,
    createdAt: true,
} satisfies Prisma.UserSelect;

// Vrne null, če email ali uporabniško ime že obstaja.
export async function registerUser({ email, username, password }: RegisterInput) {
    const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

    try {
        return await prisma.user.create({
          data: { email, username, passwordHash },
          select: PUBLIC_USER_SELECT,
        });
    } catch (error) {
        // P2002: kršena omejitev unikatnosti
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            return null;
        }
        throw error;
    }
}

// Vrne null, če email ne obstaja ali je geslo napačno.
export async function loginUser({ email, password }: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { ...PUBLIC_USER_SELECT, passwordHash: true },
    });

    const isPasswordValid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
    if (!user || !isPasswordValid) {
        return null;
    }

    return {
        accessToken: createAccessToken(user.id),
        refreshToken: createRefreshToken(user.id),
        user: {
            id: user.id,
            email: user.email,
            username: user.username,
            createdAt: user.createdAt,
        },
    };
}


// Vrne null, če račun ne obstaja več.
export async function getUserById(id: string) {
    return prisma.user.findUnique({ where: { id }, select: PUBLIC_USER_SELECT });
}