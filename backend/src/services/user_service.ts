import type { Role } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

// Vrne null, če račun ne obstaja več.
export async function getUserRole(id: string): Promise<Role | null> {
    const user = await prisma.user.findUnique({ where: { id }, select: { role: true } });
    return user?.role ?? null;
}
