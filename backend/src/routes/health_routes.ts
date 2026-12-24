import {Router} from "express";
import { getHealth } from "../controllers/health_controller.js";

export const healthRoutes = Router();

healthRoutes.get("/health", getHealth);