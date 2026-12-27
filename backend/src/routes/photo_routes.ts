import { Router } from "express";
import { putPhotoRating, removePhoto } from "../controllers/photo_controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireAccount } from "../middleware/require_role.js";
import { validate } from "../middleware/validate.js";
import { photoIdParamsSchema, ratePhotoSchema } from "../schemas/photo_schema.js";

export const photoRoutes = Router();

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
