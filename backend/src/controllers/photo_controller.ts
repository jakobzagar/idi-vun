import type { Request, Response } from "express";
import type { EventIdParams } from "../schemas/event_schema.js";
import type {
    CreatePhotoInput,
    ListPhotosQuery,
    PhotoIdParams,
    RatePhotoInput,
} from "../schemas/photo_schema.js";
import {
    createPhoto,
    deletePhoto,
    listEventPhotos,
    ratePhoto,
} from "../services/photo_service.js";
import { sendEventNotFound } from "./event_controller.js";

export async function getEventPhotos(
    request: Request<EventIdParams, unknown, unknown, ListPhotosQuery>,
    response: Response,
) {
    const photos = await listEventPhotos(request.params.id, request.query);

    if (!photos) {
        sendEventNotFound(response);
        return;
    }

    response.json(photos);
}

export async function postEventPhoto(
    request: Request<EventIdParams, unknown, CreatePhotoInput>,
    response: Response,
) {
    if (!request.userId) {
        sendUnauthorized(response);
        return;
    }

    if (!request.file) {
        response.status(400).json({
            error: {
                message: "Neveljavni vhodni podatki",
                fields: [{ location: "body", field: "image", message: "Fotografija manjka" }],
            },
        });
        return;
    }

    const result = await createPhoto({
        userId: request.userId,
        eventId: request.params.id,
        data: request.file.buffer,
        caption: request.body.caption ?? null,
    });

    if (result === "unsupported_type") {
        response.status(415).json({
            error: { message: "Dovoljene so samo slike JPEG, PNG in WebP" },
        });
        return;
    }

    if (result === "invalid_image") {
        response.status(400).json({
            error: { message: "Fotografija je poškodovana ali ima preveč slikovnih pik" },
        });
        return;
    }

    if (result === "event_not_found") {
        sendEventNotFound(response);
        return;
    }

    response.status(201).json(result);
}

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
