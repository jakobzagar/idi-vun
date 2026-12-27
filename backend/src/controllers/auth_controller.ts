import type { CookieOptions, Request, Response } from "express";
import { readEnv } from "../lib/env.js";
import { REFRESH_TOKEN_TTL_SECONDS } from "../lib/token.js";
import type { ChangePasswordInput, LoginInput, RegisterInput } from "../schemas/auth_schema.js";
import {
  changeUserPassword,
  getUserById,
  loginUser,
  refreshSession,
  registerUser,
  revokeRefreshToken,
} from "../services/auth_service.js";

const REFRESH_COOKIE_NAME = "refreshToken";
const LOCAL_HOSTNAMES = ["localhost", "127.0.0.1"];
// brskalnik piškotek izbriše le, če se možnosti ujemajo s tistimi ob nastavitvi
const REFRESH_COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  // samo lokalni razvoj teče prek HTTP
  secure: !LOCAL_HOSTNAMES.includes(new URL(readEnv("FRONTEND_URL")).hostname),
  sameSite: "strict",
  path: "/api/auth",
};

function setRefreshCookie(response: Response, refreshToken: string) {
  response.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...REFRESH_COOKIE_OPTIONS,
    maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
  });
}

export function clearRefreshCookie(response: Response) {
  response.clearCookie(REFRESH_COOKIE_NAME, REFRESH_COOKIE_OPTIONS);
}

function readRefreshCookie(request: Request): string | null {
  const token: unknown = request.cookies[REFRESH_COOKIE_NAME];
  // cookie-parser vrednosti s predpono "j:" pretvori v objekt
  return typeof token === "string" ? token : null;
}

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

  setRefreshCookie(response, result.refreshToken);
  response.json({ accessToken: result.accessToken, user: result.user });
}

export async function refresh(request: Request, response: Response) {
  const currentToken = readRefreshCookie(request);
  const result = currentToken ? await refreshSession(currentToken) : null;

  if (!result) {
    response.status(401).json({ error: { message: "Prijava je potrebna" } });
    return;
  }

  setRefreshCookie(response, result.refreshToken);
  response.json({ accessToken: result.accessToken });
}

export async function logout(request: Request, response: Response) {
  const refreshToken = readRefreshCookie(request);
  if (refreshToken) {
    await revokeRefreshToken(refreshToken);
  }

  clearRefreshCookie(response);
  response.status(204).end();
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

export async function changePassword(
  request: Request<Request["params"], unknown, ChangePasswordInput>,
  response: Response,
) {
  if (!request.userId) {
    response.status(401).json({ error: { message: "Prijava je potrebna" } });
    return;
  }

  const isChanged = await changeUserPassword(request.userId, request.body);

  if (!isChanged) {
    response.status(400).json({ error: { message: "Trenutno geslo je napačno" } });
    return;
  }

  response.status(204).end();
}
