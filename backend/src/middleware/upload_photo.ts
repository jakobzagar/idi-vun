import type { NextFunction, Request, Response } from "express";
import multer from "multer";

const MAX_PHOTO_SIZE_MB = 5;
const MAX_FIELDS = 5;
const MAX_FIELD_SIZE_BYTES = 16 * 1024;

// v pomnilniku, da se na disk zapiše šele preverjena slika
const parsePhoto = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_PHOTO_SIZE_MB * 1024 * 1024,
        files: 1,
        fields: MAX_FIELDS,
        fieldSize: MAX_FIELD_SIZE_BYTES,
    },
}).single("image");

// Prebere obrazec z eno sliko v request.file in ostalimi polji v request.body.
export function uploadPhoto<Params>(
    request: Request<Params>,
    response: Response,
    next: NextFunction,
) {
    parsePhoto(request as Request, response, (error: unknown) => {
        if (!error) {
            next();
            return;
        }

        if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
            response.status(413).json({
                error: { message: `Fotografija je lahko velika največ ${MAX_PHOTO_SIZE_MB} MB` },
            });
            return;
        }

        // datoteka ostane v pomnilniku, zato so vse druge napake posledica neveljavnega obrazca
        response.status(400).json({ error: { message: "Neveljaven obrazec s fotografijo" } });
    });
}
