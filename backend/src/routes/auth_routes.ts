import { Router } from "express";
import {
  getCurrentUser,
  login,register,} from "../controllers/auth_controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import { loginSchema, registerSchema } from "../schemas/auth_schema.js";

export const authRoutes = Router();

authRoutes.post("/auth/register", validate({ body: registerSchema }), register);
authRoutes.post("/auth/login", validate({ body: loginSchema }), login);
authRoutes.get("/auth/me", authenticate, getCurrentUser);
