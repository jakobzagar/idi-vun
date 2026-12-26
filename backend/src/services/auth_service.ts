import bcrypt from "bcrypt";
import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import {
    createAccessToken,
    createRefreshToken,
    hashToken,
    REFRESH_TOKEN_TTL_SECONDS,
    verifyRefreshToken,
} from "../lib/token.js";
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

    const refreshToken = createRefreshToken(user.id);
    await prisma.$transaction([
        // sproti počistimo potekle prijave uporabnika
        prisma.refreshToken.deleteMany({
            where: { userId: user.id, expiresAt: { lte: new Date() } },
        }),
        prisma.refreshToken.create({
            data: { userId: user.id, ...toStoredToken(refreshToken) },
        }),
    ]);

    return {
        accessToken: createAccessToken(user.id),
        refreshToken,
        user: {
            id: user.id,
            email: user.email,
            username: user.username,
            createdAt: user.createdAt,
        },
    };
}

function toStoredToken(refreshToken: string) {
    return {
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000),
    };
}

// Vrne null, če je refresh token neveljaven, potekel ali preklican.
export async function refreshSession(currentToken: string) {
    const userId = verifyRefreshToken(currentToken);
    if (!userId) {
        return null;
    }

    const refreshToken = createRefreshToken(userId);
    // pogojna posodobitev: ob sočasnih zahtevkih isti token uspe zamenjati samo eden
    const { count } = await prisma.refreshToken.updateMany({
        where: { tokenHash: hashToken(currentToken) },
        data: toStoredToken(refreshToken),
    });
    if (count === 0) {
        return null;
    }

    return { accessToken: createAccessToken(userId), refreshToken };
}

export async function revokeRefreshToken(refreshToken: string) {
    // deleteMany ne vrže napake, če je token že preklican
    await prisma.refreshToken.deleteMany({
        where: { tokenHash: hashToken(refreshToken) },
    });
}

// Vrne null, če račun ne obstaja več.
export async function getUserById(id: string) {
    return prisma.user.findUnique({ where: { id }, select: PUBLIC_USER_SELECT });
}