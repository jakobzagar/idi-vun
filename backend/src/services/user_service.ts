import { Prisma, type Role } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { PUBLIC_USER_SELECT } from "./auth_service.js";

// Vrne null, če račun ne obstaja več.
export async function getUserRole(id: string): Promise<Role | null> {
    const user = await prisma.user.findUnique({ where: { id }, select: { role: true } });
    return user?.role ?? null;
}

// Vrne null, če uporabnik ne obstaja.
export async function updateUserRole(id: string, role: Role) {
    try {
        return await prisma.user.update({
            where: { id },
            data: { role },
            select: PUBLIC_USER_SELECT,
        });
    } catch (error) {
        // P2025: zapis za posodobitev ne obstaja
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            return null;
        }
        throw error;
    }
}
