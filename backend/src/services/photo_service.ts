import { Prisma, Role } from "../generated/prisma/client.js";
import { detectImageExtension } from "../lib/image_type.js";
import { removePhotoMetadata } from "../lib/photo_processing.js";
import { deletePhotoFiles, savePhotoFile } from "../lib/photo_storage.js";
import { prisma } from "../lib/prisma.js";
import type { ListPhotosQuery } from "../schemas/photo_schema.js";
import { getUserRole } from "./user_service.js";

interface PhotoRow {
    id: string;
    imageUrl: string;
    caption: string | null;
    createdAt: Date;
    userId: string;
    username: string;
    averageRating: number | null;
    ratingCount: number;
}

// Vrne null, če dogodek ne obstaja.
export async function listEventPhotos(eventId: string, { page, limit, sort }: ListPhotosQuery) {
    // neocenjene fotografije so pri razvrščanju po oceni na koncu
    const ratingOrder =
        sort === "rating" ? Prisma.sql`AVG(rating."score") DESC NULLS LAST,` : Prisma.empty;

    const [event, rows, total] = await prisma.$transaction([
        prisma.event.findUnique({ where: { id: eventId }, select: { id: true } }),
        // Prisma ne podpira razvrščanja po povprečju povezanih zapisov
        prisma.$queryRaw<PhotoRow[]>`
            SELECT photo."id", photo."imageUrl", photo."caption", photo."createdAt",
                author."id" AS "userId", author."username",
                AVG(rating."score")::float8 AS "averageRating",
                COUNT(rating."id")::int AS "ratingCount"
            FROM "Photo" photo
            JOIN "User" author ON author."id" = photo."userId"
            LEFT JOIN "PhotoRating" rating ON rating."photoId" = photo."id"
            WHERE photo."eventId" = ${eventId}::uuid
            GROUP BY photo."id", author."id"
            ORDER BY ${ratingOrder} photo."createdAt" DESC, photo."id" DESC
            LIMIT ${limit} OFFSET ${(page - 1) * limit}
        `,
        prisma.photo.count({ where: { eventId } }),
    ]);

    if (!event) {
        return null;
    }

    return {
        photos: rows.map(({ userId, username, ...photo }) => ({
            ...photo,
            user: { id: userId, username },
        })),
        page,
        limit,
        total,
    };
}

interface NewPhoto {
    userId: string;
    eventId: string;
    data: Buffer;
    caption: string | null;
}

export async function createPhoto({ userId, eventId, data, caption }: NewPhoto) {
    const extension = detectImageExtension(data);
    if (!extension) {
        return "unsupported_type";
    }
    if (!(await prisma.event.findUnique({ where: { id: eventId }, select: { id: true } }))) {
        return "event_not_found";
    }

    const cleanData = await removePhotoMetadata(data, extension);
    if (!cleanData) {
        return "invalid_image";
    }

    const imageUrl = await savePhotoFile(cleanData, extension);
    try {
        const photo = await prisma.photo.create({
            data: { userId, eventId, imageUrl, caption },
            select: {
                id: true,
                imageUrl: true,
                caption: true,
                createdAt: true,
                user: { select: { id: true, username: true } },
            },
        });
        // enaka oblika kot v seznamu; nova fotografija še nima ocen
        return { ...photo, averageRating: null, ratingCount: 0 };
    } catch (error) {
        // brez zapisa v bazi datoteke ne bi nihče več izbrisal
        await deletePhotoFiles([imageUrl]);

        // P2003: dogodek je bil izbrisan med nalaganjem
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
            return "event_not_found";
        }
        throw error;
    }
}

// Shrani ali zamenja oceno uporabnika. Vrne false, če fotografija ne obstaja.
export async function ratePhoto(userId: string, photoId: string, score: number): Promise<boolean> {
    try {
        await prisma.photoRating.upsert({
            where: { userId_photoId: { userId, photoId } },
            create: { userId, photoId, score },
            update: { score },
        });
        return true;
    } catch (error) {
        // P2003: kršen tuji ključ; račun je preverjen že prej, zato manjka fotografija
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
            return false;
        }
        throw error;
    }
}

export type PhotoDeletion = "deleted" | "forbidden" | "photo_not_found";

// Izbriše fotografijo in njeno datoteko; komentarje in ocene izbriše baza.
// Dovoljeno je uporabniku, ki jo je naložil, in adminu.
export async function deletePhoto(userId: string, id: string): Promise<PhotoDeletion> {
    const photo = await prisma.photo.findUnique({
        where: { id },
        select: { userId: true, imageUrl: true },
    });
    if (!photo) {
        return "photo_not_found";
    }
    if (photo.userId !== userId && (await getUserRole(userId)) !== Role.ADMIN) {
        return "forbidden";
    }

    // deleteMany ne vrže napake, če je fotografijo medtem izbrisal nekdo drug
    const { count } = await prisma.photo.deleteMany({ where: { id } });
    if (count === 0) {
        return "photo_not_found";
    }

    // šele po izbrisu zapisa, sicer bi ob napaki ostal zapis brez datoteke
    await deletePhotoFiles([photo.imageUrl]);
    return "deleted";
}
