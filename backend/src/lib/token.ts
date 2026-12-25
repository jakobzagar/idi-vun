import jwt from "jsonwebtoken";

const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;

function readSecret(name: string): string {
  const secret = process.env[name];
  if (!secret) {
    throw new Error(`${name} environment variable is not configured`);
  }
  return secret;
}

// ločeni skrivnosti: refresh tokena ni mogoče uporabiti kot access token
const accessSecret = readSecret("JWT_ACCESS_SECRET");
const refreshSecret = readSecret("JWT_REFRESH_SECRET");

export function createAccessToken(userId: string): string {
  return jwt.sign({}, accessSecret, {
    subject: userId,
    expiresIn: ACCESS_TOKEN_TTL_SECONDS,
  });
}

export function createRefreshToken(userId: string): string {
  return jwt.sign({}, refreshSecret, {
    subject: userId,
    expiresIn: REFRESH_TOKEN_TTL_SECONDS,
  });
}
