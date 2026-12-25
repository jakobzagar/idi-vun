import { Router } from "express";
import { login, register } from "../controllers/auth_controller.js";
import { validate } from "../middleware/validate.js";
import { loginSchema, registerSchema } from "../schemas/auth_schema.js";

export const authRoutes = Router();

authRoutes.post("/auth/register", validate({ body: registerSchema }), register);
authRoutes.post("/auth/login", validate({ body: loginSchema }), login);
