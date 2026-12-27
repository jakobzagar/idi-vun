import type { Request, Response } from "express";
import type { CommentIdParams, CreateCommentInput } from "../schemas/comment_schema.js";
import type { PaginationQuery } from "../schemas/pagination_schema.js";
import type { PhotoIdParams } from "../schemas/photo_schema.js";
import { createComment, deleteComment, listComments } from "../services/comment_service.js";
import { sendPhotoNotFound } from "./photo_controller.js";

export async function getComments(
    request: Request<PhotoIdParams, unknown, unknown, PaginationQuery>,
    response: Response,
) {
    const comments = await listComments(request.params.id, request.query);

    if (!comments) {
        sendPhotoNotFound(response);
        return;
    }

    response.json(comments);
}

export async function postComment(
    request: Request<PhotoIdParams, unknown, CreateCommentInput>,
    response: Response,
) {
    if (!request.userId) {
        sendUnauthorized(response);
        return;
    }

    const comment = await createComment(request.userId, request.params.id, request.body.content);

    if (!comment) {
        sendPhotoNotFound(response);
        return;
    }

    response.status(201).json(comment);
}

export async function removeComment(request: Request<CommentIdParams>, response: Response) {
    if (!request.userId) {
        sendUnauthorized(response);
        return;
    }

    const result = await deleteComment(request.userId, request.params.id);

    if (result === "comment_not_found") {
        response.status(404).json({ error: { message: "Komentar ne obstaja" } });
        return;
    }

    if (result === "forbidden") {
        response.status(403).json({ error: { message: "Za to dejanje nimaš pravic" } });
        return;
    }

    response.status(204).end();
}

function sendUnauthorized(response: Response) {
    response.status(401).json({ error: { message: "Prijava je potrebna" } });
}
