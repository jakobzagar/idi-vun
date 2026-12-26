import { Router } from "express";
import { updateRole } from "../controllers/user_controller.js";
import { Role } from "../generated/prisma/client.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireRole } from "../middleware/require_role.js";
import { validate } from "../middleware/validate.js";
import { updateRoleSchema, userIdParamsSchema } from "../schemas/user_schema.js";

export const userRoutes = Router();

userRoutes.patch(
    "/users/:id/role",
    authenticate,
    requireRole(Role.ADMIN),
    validate({ params: userIdParamsSchema, body: updateRoleSchema }),
    updateRole,
);
