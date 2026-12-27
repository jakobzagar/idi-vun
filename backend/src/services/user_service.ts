import { Prisma, type Role } from "../generated/prisma/client.js";
import { deletePhotoFiles } from "../lib/photo_storage.js";
import { prisma } from "../lib/prisma.js";
import type { UpdateProfileInput } from "../schemas/user_schema.js";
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

// Javni profil brez emaila in vloge. Vrne null, če uporabnik ne obstaja.
export async function getUserProfile(id: string) {
    return prisma.user.findUnique({
        where: { id },
        select: { id: true, username: true, avatarUrl: true, createdAt: true },
    });
}

export async function updateUserProfile(id: string, { username }: UpdateProfileInput) {
    try {
        return await prisma.user.update({
            where: { id },
            data: username === undefined ? {} : { username },
            select: PUBLIC_USER_SELECT,
        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            // P2002: kršena omejitev unikatnosti
            if (error.code === "P2002") {
                return "username_taken";
            }
            // P2025: zapis za posodobitev ne obstaja
            if (error.code === "P2025") {
                return "user_not_found";
            }
        }
        throw error;
    }
}

// Izbriše račun ter datoteke fotografij in profilne slike; povezane zapise uredi baza.
// Vrne false, če račun ne obstaja več.
export async function deleteUser(id: string): Promise<boolean> {
    const imageUrls = await prisma.$transaction(async (transaction) => {
        // zaklep zadrži sočasno nalaganje, da po branju seznama ne nastane nova fotografija
        await transaction.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${id}::uuid FOR UPDATE`;

        const user = await transaction.user.findUnique({
            where: { id },
            select: { avatarUrl: true, photos: { select: { imageUrl: true } } },
        });
        if (!user) {
            return null;
        }

        await transaction.user.delete({ where: { id }, select: { id: true } });

        const photoUrls = user.photos.map(({ imageUrl }) => imageUrl);
        return user.avatarUrl ? [...photoUrls, user.avatarUrl] : photoUrls;
    });

    if (!imageUrls) {
        return false;
    }

    // šele po potrjeni transakciji, sicer bi ob napaki ostali zapisi brez datotek
    await deletePhotoFiles(imageUrls);
    return true;
}
