import { updateProfileSchema } from "@idi-vun/shared";
import { Router } from "express";
import {
    getProfile,
    getUsers,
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
    searchUsersSchema,
    updateRoleSchema,
    userIdParamsSchema,
} from "../schemas/user_schema.js";

export const userRoutes = Router();

// get namesto use, da javni profil na /users/:id ostane dostopen brez prijave
userRoutes.get("/users", authenticate, requireAccount);
userRoutes.get("/users", validate({ query: searchUsersSchema }), getUsers);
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
