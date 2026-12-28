import { Router } from "express";
import {
    getProfile,
    patchProfile,
    postAvatar,
    removeAccount,
    updateRole,
} from "../controllers/user_controller.js";
import { Role } from "../generated/prisma/client.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireAccount, requireRole } from "../middleware/require_role.js";
import { uploadPhoto } from "../middleware/upload_photo.js";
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
userRoutes.post("/users/me/avatar", authenticate, requireAccount, uploadPhoto, postAvatar);
userRoutes.delete("/users/me", authenticate, removeAccount);

userRoutes.patch(
    "/users/:id/role",
    authenticate,
    requireRole(Role.ADMIN),
    validate({ params: userIdParamsSchema, body: updateRoleSchema }),
    updateRole,
);
