import type { CreateReviewInput, UpdateReviewInput } from "@idi-vun/shared";
import type { Request, Response } from "express";
import type { EventIdParams } from "../schemas/event_schema.js";
import type { PaginationQuery } from "../schemas/pagination_schema.js";
import type { ReviewIdParams } from "../schemas/review_schema.js";
import {
    createReview,
    deleteReview,
    listReviews,
    updateReview,
} from "../services/review_service.js";
import { sendForbidden, sendUnauthorized } from "./error_responses.js";
import { sendEventNotFound } from "./event_controller.js";

export async function getReviews(
    request: Request<EventIdParams, unknown, unknown, PaginationQuery>,
    response: Response,
) {
    const reviews = await listReviews(request.params.id, request.query);

    if (!reviews) {
        sendEventNotFound(response);
        return;
    }

    response.json(reviews);
}

export async function postReview(
    request: Request<EventIdParams, unknown, CreateReviewInput>,
    response: Response,
) {
    if (!request.userId) {
        sendUnauthorized(response);
        return;
    }

    const result = await createReview(request.userId, request.params.id, request.body);

    if (result === "event_not_found") {
        sendEventNotFound(response);
        return;
    }

    if (result === "event_not_past") {
        response.status(409).json({
            error: { message: "Dogodek lahko oceniš šele, ko se konča" },
        });
        return;
    }

    if (result === "already_reviewed") {
        response.status(409).json({ error: { message: "Dogodek si že ocenil" } });
        return;
    }

    response.status(201).json(result);
}

export async function patchReview(
    request: Request<ReviewIdParams, unknown, UpdateReviewInput>,
    response: Response,
) {
    if (!request.userId) {
        sendUnauthorized(response);
        return;
    }

    const result = await updateReview(request.userId, request.params.id, request.body);

    if (result === "review_not_found") {
        sendReviewNotFound(response);
        return;
    }

    if (result === "forbidden") {
        sendForbidden(response);
        return;
    }

    response.json(result);
}

export async function removeReview(request: Request<ReviewIdParams>, response: Response) {
    if (!request.userId) {
        sendUnauthorized(response);
        return;
    }

    const result = await deleteReview(request.userId, request.params.id);

    if (result === "review_not_found") {
        sendReviewNotFound(response);
        return;
    }

    if (result === "forbidden") {
        sendForbidden(response);
        return;
    }

    response.status(204).end();
}

function sendReviewNotFound(response: Response) {
    response.status(404).json({ error: { message: "Ocena ne obstaja" } });
}
