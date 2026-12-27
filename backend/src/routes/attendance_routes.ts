import { Router } from "express";
import {
    getAttendees,
    getMyEvents,
    putAttendance,
    removeAttendance,
} from "../controllers/attendance_controller.js";
import { Role } from "../generated/prisma/client.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireRole } from "../middleware/require_role.js";
import { validate } from "../middleware/validate.js";
import { setAttendanceSchema } from "../schemas/attendance_schema.js";
import { eventIdParamsSchema, listMyEventsSchema } from "../schemas/event_schema.js";
import { paginationSchema } from "../schemas/pagination_schema.js";

export const attendanceRoutes = Router();

attendanceRoutes.use(
    ["/events/:id/attendance", "/events/:id/attendees", "/users/me/events"],
    authenticate,
    // vsaka vloga je dovoljena; zavrne samo token računa, ki ne obstaja več
    requireRole(...Object.values(Role)),
);

attendanceRoutes.put(
    "/events/:id/attendance",
    validate({ params: eventIdParamsSchema, body: setAttendanceSchema }),
    putAttendance,
);
attendanceRoutes.delete(
    "/events/:id/attendance",
    validate({ params: eventIdParamsSchema }),
    removeAttendance,
);
attendanceRoutes.get(
    "/events/:id/attendees",
    validate({ params: eventIdParamsSchema, query: paginationSchema }),
    getAttendees,
);
attendanceRoutes.get("/users/me/events", validate({ query: listMyEventsSchema }), getMyEvents);
