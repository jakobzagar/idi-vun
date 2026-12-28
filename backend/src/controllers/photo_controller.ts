import type { CreatePhotoInput } from "@idi-vun/shared";
import type { Request, Response } from "express";
import type { EventIdParams } from "../schemas/event_schema.js";
import type {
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
import {
    sendForbidden,
    sendInvalidImage,
    sendMissingImage,
    sendUnauthorized,
    sendUnsupportedImageType,
} from "./error_responses.js";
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
        sendMissingImage(response);
        return;
    }

    const result = await createPhoto({
        userId: request.userId,
        eventId: request.params.id,
        data: request.file.buffer,
        caption: request.body.caption ?? null,
    });

    if (result === "unsupported_type") {
        sendUnsupportedImageType(response);
        return;
    }

    if (result === "invalid_image") {
        sendInvalidImage(response);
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
        sendForbidden(response);
        return;
    }

    response.status(204).end();
}

export function sendPhotoNotFound(response: Response) {
    response.status(404).json({ error: { message: "Fotografija ne obstaja" } });
}
