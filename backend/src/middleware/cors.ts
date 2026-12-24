import cors from "cors";

const frontendUrl = process.env.FRONTEND_URL;
if (!frontendUrl) {
  throw new Error("FRONTEND_URL environment variable is not configured");
}

export const corsMiddleware = cors({
  origin: frontendUrl,
  // potrebno za pošiljanje piškotka pri osveževanju tokena
  credentials: true,
});