import express from "express";
import { healthRoutes } from "./routes/health_routes.js";
import { errorHandler, notFoundHandler } from "./middleware/error_handler.js";

export const app = express();

app.use(express.json());

app.use("/api",healthRoutes);

app.use(notFoundHandler);
app.use(errorHandler);
