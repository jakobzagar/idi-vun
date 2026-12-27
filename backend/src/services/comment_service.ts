import { Prisma, Role } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import type { PaginationQuery } from "../schemas/pagination_schema.js";
import { getUserRole } from "./user_service.js";

const COMMENT_SELECT = {
    id: true,
    content: true,
    createdAt: true,
    user: { select: { id: true, username: true } },
} satisfies Prisma.CommentSelect;

// Vrne null, če fotografija ne obstaja.
export async function listComments(photoId: string, { page, limit }: PaginationQuery) {
    const [photo, comments, total] = await prisma.$transaction([
        prisma.photo.findUnique({ where: { id: photoId }, select: { id: true } }),
        prisma.comment.findMany({
            where: { photoId },
            select: COMMENT_SELECT,
            // id določi vrstni red ob enakem času
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.comment.count({ where: { photoId } }),
    ]);

    return photo ? { comments, page, limit, total } : null;
}

// Vrne null, če fotografija ne obstaja.
export async function createComment(userId: string, photoId: string, content: string) {
    try {
        return await prisma.comment.create({
            data: { userId, photoId, content },
            select: COMMENT_SELECT,
        });
    } catch (error) {
        // P2003: kršen tuji ključ; račun je preverjen že prej, zato manjka fotografija
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
            return null;
        }
        throw error;
    }
}

export type CommentDeletion = "deleted" | "forbidden" | "comment_not_found";

// Dovoljeno je avtorju komentarja in adminu.
export async function deleteComment(userId: string, id: string): Promise<CommentDeletion> {
    const comment = await prisma.comment.findUnique({ where: { id }, select: { userId: true } });
    if (!comment) {
        return "comment_not_found";
    }
    if (comment.userId !== userId && (await getUserRole(userId)) !== Role.ADMIN) {
        return "forbidden";
    }

    // deleteMany ne vrže napake, če je komentar medtem izbrisal nekdo drug
    const { count } = await prisma.comment.deleteMany({ where: { id } });
    return count === 0 ? "comment_not_found" : "deleted";
}
