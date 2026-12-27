import { Prisma, Role } from "../generated/prisma/client.js";
import { deletePhotoFiles } from "../lib/photo_storage.js";
import { prisma } from "../lib/prisma.js";
import { getUserRole } from "./user_service.js";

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
