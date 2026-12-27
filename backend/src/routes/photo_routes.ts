import { Router } from "express";
import { putPhotoRating, removePhoto } from "../controllers/photo_controller.js";
import { Role } from "../generated/prisma/client.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireRole } from "../middleware/require_role.js";
import { validate } from "../middleware/validate.js";
import { photoIdParamsSchema, ratePhotoSchema } from "../schemas/photo_schema.js";

export const photoRoutes = Router();

// vsaka vloga je dovoljena; zavrne samo token računa, ki ne obstaja več
const requireAccount = requireRole(...Object.values(Role));

photoRoutes.put(
    "/photos/:id/rating",
    authenticate,
    requireAccount,
    validate({ params: photoIdParamsSchema, body: ratePhotoSchema }),
    putPhotoRating,
);
photoRoutes.delete(
    "/photos/:id",
    authenticate,
    requireAccount,
    validate({ params: photoIdParamsSchema }),
    removePhoto,
);
