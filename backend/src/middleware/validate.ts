import type { Request, RequestHandler } from "express";
import { z } from "zod";

// privzeta sporočila o napakah v slovenščini
z.config(z.locales.sl());

const REQUEST_PARTS = ["body", "query", "params"] as const;

type RequestPart = (typeof REQUEST_PARTS)[number];

interface RequestSchemas {
    body?: z.ZodObject;
    query?: z.ZodObject;
    params?: z.ZodObject;
}

// tip preverjenega dela zahtevka; brez sheme ostane privzeti Expressov tip
type Validated<Schemas extends RequestSchemas, Part extends RequestPart> =
    Schemas[Part] extends z.ZodObject ? z.output<Schemas[Part]> : Request[Part];

interface FieldError {
    location: RequestPart;
    field: string;
    message: string;
}

function toFieldErrors(location: RequestPart, error: z.ZodError): FieldError[] {
    return error.issues.map((issue) => ({
        location,
        field: issue.path.join("."),
        message: issue.message,
    }));
}

export function validate<Schemas extends RequestSchemas>(
    schemas: Schemas,
): RequestHandler<
    Validated<Schemas, "params">,
    unknown,
    Validated<Schemas, "body">,
    Validated<Schemas, "query">
> {
    return (request, response, next) => {
        const fields: FieldError[] = [];

        for (const part of REQUEST_PARTS) {
            const schema: z.ZodObject | undefined = schemas[part];
            if (!schema) {
                continue;
            }

            // brez telesa je body undefined; prazen objekt poskrbi za napako pri vsakem obveznem polju
            const result = schema.safeParse(request[part] ?? {});
            if (!result.success) {
                fields.push(...toFieldErrors(part, result.error));
                continue;
            }

            // request.query je v Express 5 samo getter
            Object.defineProperty(request, part, {
                value: result.data,
                writable: true,
                enumerable: true,
                configurable: true,
            });
        }

        if (fields.length > 0) {
            response.status(400).json({
                error: { message: "Neveljavni vhodni podatki", fields },
            });
            return;
        }

        next();
    };
}
