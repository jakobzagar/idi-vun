import type {NextFunction, Request, Response} from "express";

export function notFoundHandler(_request: Request, response: Response) {
    response.status(404).json({ error: { message: "Pot ne obstaja" } });
}


export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction,
) {
  if (response.headersSent) {
    _next(error);
    return;
  }

  //napake odjemalca (4xx), npr. neveljaven JSON zahtevek
  if (
    error instanceof Error &&
    "status" in error &&
    typeof error.status === "number" &&
    error.status >= 400 &&
    error.status < 500
  ) {
    response.status(error.status).json({ error: { message: error.message } });
    return;
  }

  console.error(error);
  response.status(500).json({ error: { message: "Napaka na strežniku" } });
}
