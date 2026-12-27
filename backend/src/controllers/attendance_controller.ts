import type { Request, Response } from "express";
import type { SetAttendanceInput } from "../schemas/attendance_schema.js";
import type { EventIdParams, PeriodQuery } from "../schemas/event_schema.js";
import type { PaginationQuery } from "../schemas/pagination_schema.js";
import {
    type AttendanceChange,
    cancelAttendance,
    listAttendedEvents,
    listAttendees,
    setAttendance,
} from "../services/attendance_service.js";
import { sendEventNotFound } from "./event_controller.js";

export async function putAttendance(
    request: Request<EventIdParams, unknown, SetAttendanceInput>,
    response: Response,
) {
    if (!request.userId) {
        sendUnauthorized(response);
        return;
    }

    const { status } = request.body;
    const result = await setAttendance(request.userId, request.params.id, status);

    if (result !== "saved") {
        sendChangeProblem(response, result);
        return;
    }

    response.json({ status });
}

export async function removeAttendance(request: Request<EventIdParams>, response: Response) {
    if (!request.userId) {
        sendUnauthorized(response);
        return;
    }

    const result = await cancelAttendance(request.userId, request.params.id);

    if (result !== "saved") {
        sendChangeProblem(response, result);
        return;
    }

    response.status(204).end();
}

export async function getAttendees(
    request: Request<EventIdParams, unknown, unknown, PaginationQuery>,
    response: Response,
) {
    const attendees = await listAttendees(request.params.id, request.query);

    if (!attendees) {
        sendEventNotFound(response);
        return;
    }

    response.json(attendees);
}

export async function getMyEvents(
    request: Request<Request["params"], unknown, unknown, PaginationQuery & PeriodQuery>,
    response: Response,
) {
    if (!request.userId) {
        sendUnauthorized(response);
        return;
    }

    response.json(await listAttendedEvents(request.userId, request.query));
}

function sendChangeProblem(response: Response, problem: Exclude<AttendanceChange, "saved">) {
    if (problem === "event_not_found") {
        sendEventNotFound(response);
        return;
    }

    response.status(409).json({
        error: { message: "Udeležbe na preteklem dogodku ni mogoče spreminjati" },
    });
}

function sendUnauthorized(response: Response) {
    response.status(401).json({ error: { message: "Prijava je potrebna" } });
}
