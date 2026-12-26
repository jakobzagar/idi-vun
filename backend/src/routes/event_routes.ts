import { Router } from "express";
import { getEvent, getEvents, patchEvent, removeEvent } from "../controllers/event_controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireEventEditor } from "../middleware/require_event_editor.js";
import { validate } from "../middleware/validate.js";
import {
    eventIdParamsSchema,
    listEventsSchema,
    updateEventSchema,
} from "../schemas/event_schema.js";

export const eventRoutes = Router();

eventRoutes.get("/events", validate({ query: listEventsSchema }), getEvents);
eventRoutes.get("/events/:id", validate({ params: eventIdParamsSchema }), getEvent);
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
