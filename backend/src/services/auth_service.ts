import { randomUUID } from "node:crypto";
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
import type { ChangePasswordInput, LoginInput, RegisterInput } from "../schemas/auth_schema.js";

const BCRYPT_COST = 12;
const ROTATION_GRACE_MS = 10 * 1000;
// nadomestni hash, da prijava z neobstoječim emailom traja enako dolgo
const DUMMY_PASSWORD_HASH = await bcrypt.hash("dummy-password", BCRYPT_COST);

// hash gesla ne sme zapustiti servisa
export const PUBLIC_USER_SELECT = {
    id: true,
    email: true,
    username: true,
    role: true,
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

    const sessionId = randomUUID();
    const issuedAt = new Date();
    const refreshToken = createRefreshToken({ userId: user.id, sessionId, issuedAt });
    await prisma.$transaction([
        // sproti počistimo potekle prijave uporabnika
        prisma.refreshToken.deleteMany({
            where: { userId: user.id, expiresAt: { lte: issuedAt } },
        }),
        prisma.refreshToken.create({
            data: { id: sessionId, userId: user.id, ...toStoredToken(refreshToken, issuedAt) },
        }),
    ]);

    return {
        accessToken: createAccessToken(user.id),
        refreshToken,
        user: {
            id: user.id,
            email: user.email,
            username: user.username,
            role: user.role,
            createdAt: user.createdAt,
        },
    };
}

function toStoredToken(refreshToken: string, issuedAt: Date) {
    return {
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(issuedAt.getTime() + REFRESH_TOKEN_TTL_SECONDS * 1000),
    };
}

// Vrne null, če je refresh token neveljaven, potekel ali preklican.
export async function refreshSession(currentToken: string) {
    const tokenData = verifyRefreshToken(currentToken);
    if (!tokenData) {
        return null;
    }

    const { userId, sessionId } = tokenData;
    const currentHash = hashToken(currentToken);
    const now = new Date();
    const createSuccessor = (issuedAt: Date) =>
        createRefreshToken({ userId, sessionId, issuedAt, tokenId: currentHash });

    // pogojna posodobitev: ob sočasnih zahtevkih isti token zamenja samo eden
    const refreshToken = createSuccessor(now);
    const { count } = await prisma.refreshToken.updateMany({
        where: { id: sessionId, tokenHash: currentHash },
        data: {
            ...toStoredToken(refreshToken, now),
            previousTokenHash: currentHash,
            rotatedAt: now,
        },
    });
    if (count > 0) {
        return { accessToken: createAccessToken(userId), refreshToken };
    }

    const session = await prisma.refreshToken.findUnique({ where: { id: sessionId } });
    if (
        session?.rotatedAt &&
        session.previousTokenHash === currentHash &&
        now.getTime() - session.rotatedAt.getTime() <= ROTATION_GRACE_MS
    ) {
        // sočasen ali ponovljen zahtevek dobi isti token kot prvi
        return {
            accessToken: createAccessToken(userId),
            refreshToken: createSuccessor(session.rotatedAt),
        };
    }

    // ponovna uporaba starega tokena lahko pomeni krajo, zato prekličemo celotno sejo
    await deleteSession(sessionId);
    return null;
}

export async function revokeRefreshToken(refreshToken: string) {
    const tokenData = verifyRefreshToken(refreshToken);
    if (tokenData) {
        await deleteSession(tokenData.sessionId);
    }
}

async function deleteSession(sessionId: string) {
    // deleteMany ne vrže napake, če je seja že preklicana
    await prisma.refreshToken.deleteMany({ where: { id: sessionId } });
}

// Vrne null, če račun ne obstaja več.
export async function getUserById(id: string) {
    return prisma.user.findUnique({ where: { id }, select: PUBLIC_USER_SELECT });
}

// Vrne false, če račun ne obstaja več ali je trenutno geslo napačno.
export async function changeUserPassword(
    userId: string,
    { currentPassword, newPassword }: ChangePasswordInput,
) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { passwordHash: true },
    });
    if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
        return false;
    }

    const passwordHash = await bcrypt.hash(newPassword, BCRYPT_COST);
    // skupna transakcija: po menjavi gesla ne sme ostati veljavna nobena stara prijava
    await prisma.$transaction([
        prisma.user.update({ where: { id: userId }, data: { passwordHash } }),
        prisma.refreshToken.deleteMany({ where: { userId } }),
    ]);

    return true;
}
