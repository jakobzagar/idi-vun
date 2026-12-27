import type { Request, Response } from "express";
import type { EventIdParams } from "../schemas/event_schema.js";
import type { CreateReviewInput } from "../schemas/review_schema.js";
import { createReview } from "../services/review_service.js";
import { sendUnauthorized } from "./error_responses.js";
import { sendEventNotFound } from "./event_controller.js";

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
