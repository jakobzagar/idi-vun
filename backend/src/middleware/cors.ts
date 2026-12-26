import cors from "cors";
import { readEnv } from "../lib/env.js";

export const corsMiddleware = cors({
  origin: readEnv("FRONTEND_URL"),
  // potrebno za pošiljanje piškotka pri osveževanju tokena
  credentials: true,
});