import { Router } from "express";
import { register } from "../controllers/auth_controller.js";
import { validate } from "../middleware/validate.js";
import { registerSchema } from "../schemas/auth_schema.js";

export const authRoutes = Router();

authRoutes.post("/auth/register", validate({ body: registerSchema }), register);
