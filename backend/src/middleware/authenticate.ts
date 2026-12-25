import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../lib/token.js";

declare module "express-serve-static-core" {
  interface Request {
    // nastavi ga authenticate; na javnih poteh ostane undefined
    userId?: string;
  }
}

const BEARER_PATTERN = /^Bearer (\S+)$/i;

export function authenticate(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  const token = request.headers.authorization?.match(BEARER_PATTERN)?.[1];
  const userId = token ? verifyAccessToken(token) : null;

  if (!userId) {
    response.status(401).json({ error: { message: "Prijava je potrebna" } });
    return;
  }

  request.userId = userId;
  next();
}
