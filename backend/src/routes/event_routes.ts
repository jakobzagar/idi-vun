import { Router } from "express";
import { getEvents } from "../controllers/event_controller.js";
import { validate } from "../middleware/validate.js";
import { listEventsSchema } from "../schemas/event_schema.js";

export const eventRoutes = Router();

eventRoutes.get("/events", validate({ query: listEventsSchema }), getEvents);
