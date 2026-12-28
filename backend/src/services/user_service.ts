import type { UpdateProfileInput } from "@idi-vun/shared";
import { Prisma, type Role } from "../generated/prisma/client.js";
import { escapeLike } from "../lib/escape_like.js";
import { detectImageExtension } from "../lib/image_type.js";
import { removePhotoMetadata } from "../lib/photo_processing.js";
import { deletePhotoFiles, savePhotoFile } from "../lib/photo_storage.js";
import { prisma } from "../lib/prisma.js";
import type { SearchUsersQuery } from "../schemas/user_schema.js";
import { PUBLIC_USER_SELECT } from "./auth_service.js";

const USER_PROFILE_SELECT = {
    id: true,
    username: true,
    avatarUrl: true,
    createdAt: true,
} satisfies Prisma.UserSelect;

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

// Poišče uporabnike po delu uporabniškega imena, ne glede na velike in male črke.
export async function searchUsers({ search, page, limit }: SearchUsersQuery) {
    const where: Prisma.UserWhereInput = {
        username: { contains: escapeLike(search), mode: "insensitive" },
    };

    const [users, total] = await prisma.$transaction([
        prisma.user.findMany({
            where,
            select: { id: true, username: true, avatarUrl: true },
            // uporabniško ime je unikatno, zato je vrstni red med stranmi stalen
            orderBy: { username: "asc" },
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.user.count({ where }),
    ]);

    return { users, page, limit, total };
}

// Javni profil brez emaila in vloge. Vrne null, če uporabnik ne obstaja.
export async function getUserProfile(id: string) {
    return prisma.user.findUnique({
        where: { id },
        select: USER_PROFILE_SELECT,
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

// Shrani novo profilno sliko in izbriše datoteko prejšnje.
export async function updateUserAvatar(id: string, data: Buffer) {
    const extension = detectImageExtension(data);
    if (!extension) {
        return "unsupported_type";
    }

    const cleanData = await removePhotoMetadata(data, extension);
    if (!cleanData) {
        return "invalid_image";
    }

    const avatarUrl = await savePhotoFile(cleanData, extension);
    try {
        const { profile, previousAvatarUrl } = await prisma.$transaction(async (transaction) => {
            // zaklep, da ob sočasnih nalaganjih vsako izbriše sliko, ki jo je res zamenjalo
            await transaction.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${id}::uuid FOR UPDATE`;

            const previous = await transaction.user.findUnique({
                where: { id },
                select: { avatarUrl: true },
            });
            const profile = await transaction.user.update({
                where: { id },
                data: { avatarUrl },
                select: USER_PROFILE_SELECT,
            });
            return { profile, previousAvatarUrl: previous?.avatarUrl };
        });

        // šele po potrjeni transakciji, sicer bi ob napaki ostal zapis brez datoteke
        if (previousAvatarUrl) {
            await deletePhotoFiles([previousAvatarUrl]);
        }
        return profile;
    } catch (error) {
        // brez zapisa v bazi datoteke ne bi nihče več izbrisal
        await deletePhotoFiles([avatarUrl]);

        // P2025: račun je bil izbrisan med nalaganjem
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            return "user_not_found";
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
