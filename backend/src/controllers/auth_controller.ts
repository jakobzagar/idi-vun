import type { Request, Response } from "express";
import { REFRESH_TOKEN_TTL_SECONDS } from "../lib/token.js";
import type { LoginInput, RegisterInput } from "../schemas/auth_schema.js";
import {
  getUserById,
  loginUser,
  registerUser,
} from "../services/auth_service.js";

const REFRESH_COOKIE_NAME = "refreshToken";

export async function register(
  request: Request<Request["params"], unknown, RegisterInput>,
  response: Response,
) {
  const user = await registerUser(request.body);

  if (!user) {
    response
      .status(409)
      .json({ error: { message: "Email ali uporabniško ime že obstaja" } });
    return;
  }

  response.status(201).json(user);
}

export async function login(
  request: Request<Request["params"], unknown, LoginInput>,
  response: Response,
) {
  const result = await loginUser(request.body);

  if (!result) {
    response
      .status(401)
      .json({ error: { message: "Napačen email ali geslo" } });
    return;
  }

  response.cookie(REFRESH_COOKIE_NAME, result.refreshToken, {
    httpOnly: true,
    // lokalni razvoj teče prek HTTP
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/auth",
    maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
  });
  response.json({ accessToken: result.accessToken, user: result.user });
}

export async function getCurrentUser(request: Request, response: Response) {
  const user = request.userId ? await getUserById(request.userId) : null;

  // token je lahko še veljaven, čeprav je račun že izbrisan
  if (!user) {
    response.status(401).json({ error: { message: "Prijava je potrebna" } });
    return;
  }

  response.json(user);
}