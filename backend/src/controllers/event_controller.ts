import type { Request, Response } from "express";
import type {
    CreateEventInput,
    EventIdParams,
    ListEventsQuery,
    MapEventsQuery,
    UpdateEventInput,
} from "../schemas/event_schema.js";
import {
    createEvent,
    deleteEvent,
    getEventDetails,
    listEvents,
    listMapEvents,
    updateEvent,
} from "../services/event_service.js";

export async function getEvents(
    request: Request<Request["params"], unknown, unknown, ListEventsQuery>,
    response: Response,
) {
    response.json(await listEvents(request.query));
}

export async function getMapEvents(
    request: Request<Request["params"], unknown, unknown, MapEventsQuery>,
    response: Response,
) {
    response.json({ events: await listMapEvents(request.query) });
}

export async function getEvent(request: Request<EventIdParams>, response: Response) {
    const event = await getEventDetails(request.params.id);

    if (!event) {
        sendEventNotFound(response);
        return;
    }

    response.json(event);
}

export async function postEvent(
    request: Request<Request["params"], unknown, CreateEventInput>,
    response: Response,
) {
    if (!request.userId) {
        response.status(401).json({ error: { message: "Prijava je potrebna" } });
        return;
    }

    const result = await createEvent(request.userId, request.body);

    if ("invalidField" in result) {
        sendInvalidField(response, result);
        return;
    }

    response.status(201).json(result.event);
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
        sendInvalidField(response, result);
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

function sendInvalidField(
    response: Response,
    { invalidField: field, message }: { invalidField: string; message: string },
) {
    response.status(400).json({
        error: {
            message: "Neveljavni vhodni podatki",
            fields: [{ location: "body", field, message }],
        },
    });
}

export function sendEventNotFound(response: Response) {
    response.status(404).json({ error: { message: "Dogodek ne obstaja" } });
}
