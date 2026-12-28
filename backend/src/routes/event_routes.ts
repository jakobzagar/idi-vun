import { createEventSchema, updateEventSchema } from "@idi-vun/shared";
import { Router } from "express";
import {
    getEvent,
    getEvents,
    getMapEvents,
    patchEvent,
    postEvent,
    removeEvent,
} from "../controllers/event_controller.js";
import { Role } from "../generated/prisma/client.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireEventEditor } from "../middleware/require_event_editor.js";
import { requireRole } from "../middleware/require_role.js";
import { validate } from "../middleware/validate.js";
import {
    eventIdParamsSchema,
    listEventsSchema,
    mapEventsSchema,
} from "../schemas/event_schema.js";

export const eventRoutes = Router();

eventRoutes.get("/events", validate({ query: listEventsSchema }), getEvents);
// pred /events/:id, sicer bi Express "map" razumel kot id
eventRoutes.get("/events/map", validate({ query: mapEventsSchema }), getMapEvents);
eventRoutes.get("/events/:id", validate({ params: eventIdParamsSchema }), getEvent);
eventRoutes.post(
    "/events",
    authenticate,
    requireRole(Role.ORGANIZER, Role.ADMIN),
    validate({ body: createEventSchema }),
    postEvent,
);
eventRoutes.patch(
    "/events/:id",
    authenticate,
    validate({ params: eventIdParamsSchema, body: updateEventSchema }),
    requireEventEditor,
    patchEvent,
);
eventRoutes.delete(
    "/events/:id",
    authenticate,
    validate({ params: eventIdParamsSchema }),
    requireEventEditor,
    removeEvent,
);
