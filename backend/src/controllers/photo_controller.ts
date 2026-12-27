import type { Request, Response } from "express";
import type { PhotoIdParams, RatePhotoInput } from "../schemas/photo_schema.js";
import { ratePhoto } from "../services/photo_service.js";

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

function sendUnauthorized(response: Response) {
    response.status(401).json({ error: { message: "Prijava je potrebna" } });
}

function sendPhotoNotFound(response: Response) {
    response.status(404).json({ error: { message: "Fotografija ne obstaja" } });
}
