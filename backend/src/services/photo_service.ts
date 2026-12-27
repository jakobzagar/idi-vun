import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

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
