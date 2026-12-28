import type { Request, Response } from "express";
import type { SetInterestsInput } from "../schemas/interest_schema.js";
import type { PaginationQuery } from "../schemas/pagination_schema.js";
import { listInterests, listSimilarUsers, replaceInterests } from "../services/interest_service.js";
import { sendInvalidField, sendUnauthorized } from "./error_responses.js";

export async function getInterests(request: Request, response: Response) {
    if (!request.userId) {
        sendUnauthorized(response);
        return;
    }

    response.json({ categories: await listInterests(request.userId) });
}

export async function putInterests(
    request: Request<Request["params"], unknown, SetInterestsInput>,
    response: Response,
) {
    const result = request.userId
        ? await replaceInterests(request.userId, request.body.categoryIds)
        : "user_not_found";

    // token je lahko še veljaven, čeprav je račun že izbrisan
    if (result === "user_not_found") {
        sendUnauthorized(response);
        return;
    }

    if (result === "category_not_found") {
        sendInvalidField(response, {
            invalidField: "categoryIds",
            message: "Kategorija ne obstaja",
        });
        return;
    }

    response.json({ categories: result });
}

export async function getSimilarUsers(
    request: Request<Request["params"], unknown, unknown, PaginationQuery>,
    response: Response,
) {
    if (!request.userId) {
        sendUnauthorized(response);
        return;
    }

    response.json(await listSimilarUsers(request.userId, request.query));
}
