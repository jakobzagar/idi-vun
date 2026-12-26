import cookieParser from "cookie-parser";
import express from "express";
import { authRoutes } from "./routes/auth_routes.js";
import { healthRoutes } from "./routes/health_routes.js";
import { errorHandler, notFoundHandler } from "./middleware/error_handler.js";
import { corsMiddleware } from "./middleware/cors.js";
import { docsRoutes } from "./routes/docs_routes.js";
export const app = express();

app.use(corsMiddleware);
app.use(express.json());
app.use(cookieParser());
app.use("/api",healthRoutes);
app.use("/api", authRoutes);
app.use("/api", docsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);
