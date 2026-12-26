import type { Request, Response } from "express";
import type { EventIdParams, ListEventsQuery, UpdateEventInput } from "../schemas/event_schema.js";
import { deleteEvent, getEventDetails, listEvents, updateEvent } from "../services/event_service.js";

export async function getEvents(
    request: Request<Request["params"], unknown, unknown, ListEventsQuery>,
    response: Response,
) {
    response.json(await listEvents(request.query));
}

export async function getEvent(request: Request<EventIdParams>, response: Response) {
    const event = await getEventDetails(request.params.id);

    if (!event) {
        sendEventNotFound(response);
        return;
    }

    response.json(event);
}

export async function patchEvent(
    request: Request<EventIdParams, unknown, UpdateEventInput>,
    response: Response,
) {
    const result = await updateEvent(request.params.id, request.body);

    if (!result) {
        sendEventNotFound(response);
        return;
    }

    if ("invalidField" in result) {
        const { invalidField: field, message } = result;
        response.status(400).json({
            error: {
                message: "Neveljavni vhodni podatki",
                fields: [{ location: "body", field, message }],
            },
        });
        return;
    }

    response.json(result.event);
}

export async function removeEvent(request: Request<EventIdParams>, response: Response) {
    if (!(await deleteEvent(request.params.id))) {
        sendEventNotFound(response);
        return;
    }

    response.status(204).end();
}

function sendEventNotFound(response: Response) {
    response.status(404).json({ error: { message: "Dogodek ne obstaja" } });
}
