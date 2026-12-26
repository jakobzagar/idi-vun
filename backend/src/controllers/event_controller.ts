import type { Request, Response } from "express";
import type { ListEventsQuery } from "../schemas/event_schema.js";
import { listEvents } from "../services/event_service.js";

export async function getEvents(
    request: Request<Request["params"], unknown, unknown, ListEventsQuery>,
    response: Response,
) {
    response.json(await listEvents(request.query));
}
