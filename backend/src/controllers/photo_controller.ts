import type { Request, Response } from "express";
import type { PhotoIdParams, RatePhotoInput } from "../schemas/photo_schema.js";
import { deletePhoto, ratePhoto } from "../services/photo_service.js";

export async function putPhotoRating(
    request: Request<PhotoIdParams, unknown, RatePhotoInput>,
    response: Response,
) {
    if (!request.userId) {
        sendUnauthorized(response);
        return;
    }

    const { score } = request.body;

    if (!(await ratePhoto(request.userId, request.params.id, score))) {
        sendPhotoNotFound(response);
        return;
    }

    response.json({ score });
}

export async function removePhoto(request: Request<PhotoIdParams>, response: Response) {
    if (!request.userId) {
        sendUnauthorized(response);
        return;
    }

    const result = await deletePhoto(request.userId, request.params.id);

    if (result === "photo_not_found") {
        sendPhotoNotFound(response);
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

export function sendPhotoNotFound(response: Response) {
    response.status(404).json({ error: { message: "Fotografija ne obstaja" } });
}
