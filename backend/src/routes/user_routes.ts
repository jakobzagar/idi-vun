import { Router } from "express";
import {
    getProfile,
    patchProfile,
    removeAccount,
    updateRole,
} from "../controllers/user_controller.js";
import { Role } from "../generated/prisma/client.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireRole } from "../middleware/require_role.js";
import { validate } from "../middleware/validate.js";
import {
    updateProfileSchema,
    updateRoleSchema,
    userIdParamsSchema,
} from "../schemas/user_schema.js";

export const userRoutes = Router();

userRoutes.get("/users/:id", validate({ params: userIdParamsSchema }), getProfile);
userRoutes.patch(
    "/users/me",
    authenticate,
    validate({ body: updateProfileSchema }),
    patchProfile,
);
userRoutes.delete("/users/me", authenticate, removeAccount);

userRoutes.patch(
    "/users/:id/role",
    authenticate,
    requireRole(Role.ADMIN),
    validate({ params: userIdParamsSchema, body: updateRoleSchema }),
    updateRole,
);
