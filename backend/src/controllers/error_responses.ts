import type { Response } from "express";

export function sendUnauthorized(response: Response) {
    response.status(401).json({ error: { message: "Prijava je potrebna" } });
}

export function sendForbidden(response: Response) {
    response.status(403).json({ error: { message: "Za to dejanje nimaš pravic" } });
}

export function sendInvalidField(
    response: Response,
    { invalidField: field, message }: { invalidField: string; message: string },
) {
    response.status(400).json({
        error: {
            message: "Neveljavni vhodni podatki",
            fields: [{ location: "body", field, message }],
        },
    });
}

export function sendMissingImage(response: Response) {
    sendInvalidField(response, { invalidField: "image", message: "Fotografija manjka" });
}

export function sendUnsupportedImageType(response: Response) {
    response.status(415).json({
        error: { message: "Dovoljene so samo slike JPEG, PNG in WebP" },
    });
}

export function sendInvalidImage(response: Response) {
    response.status(400).json({
        error: { message: "Fotografija je poškodovana ali ima preveč slikovnih pik" },
    });
}
