import { createPhotoSchema } from "@idi-vun/shared";
import express, { Router } from "express";
import {
    getEventPhotos,
    postEventPhoto,
    putPhotoRating,
    removePhoto,
} from "../controllers/photo_controller.js";
import { PHOTO_DIRECTORY } from "../lib/photo_storage.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireAccount } from "../middleware/require_role.js";
import { uploadPhoto } from "../middleware/upload_photo.js";
import { validate } from "../middleware/validate.js";
import { eventIdParamsSchema } from "../schemas/event_schema.js";
import {
    listPhotosSchema,
    photoIdParamsSchema,
    ratePhotoSchema,
} from "../schemas/photo_schema.js";

export const photoRoutes = Router();

photoRoutes.use(
    "/uploads",
    express.static(PHOTO_DIRECTORY, {
        index: false,
        redirect: false,
        // brskalnik naj vsebine ne razlaga drugače, kot jo določa končnica
        setHeaders: (response) => response.setHeader("X-Content-Type-Options", "nosniff"),
    }),
);
photoRoutes.get(
    "/events/:id/photos",
    validate({ params: eventIdParamsSchema, query: listPhotosSchema }),
    getEventPhotos,
);
photoRoutes.post(
    "/events/:id/photos",
    authenticate,
    requireAccount,
    // id se preveri pred branjem datoteke, polja obrazca pa šele po njem
    validate({ params: eventIdParamsSchema }),
    uploadPhoto,
    validate({ params: eventIdParamsSchema, body: createPhotoSchema }),
    postEventPhoto,
);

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
