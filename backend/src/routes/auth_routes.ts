import { Router } from "express";
import {
  changePassword,
  getCurrentUser,
  login,
  logout,
  refresh,
  register,
} from "../controllers/auth_controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { loginLimiter, registerLimiter } from "../middleware/rate_limit.js";
import { validate } from "../middleware/validate.js";
import { changePasswordSchema, loginSchema, registerSchema } from "../schemas/auth_schema.js";

export const authRoutes = Router();

authRoutes.post("/auth/register", validate({ body: registerSchema }), registerLimiter, register);
authRoutes.post("/auth/login", validate({ body: loginSchema }), loginLimiter, login);
authRoutes.post("/auth/refresh", refresh);
authRoutes.post("/auth/logout", logout);
authRoutes.get("/auth/me", authenticate, getCurrentUser);
authRoutes.patch(
  "/auth/password",
  authenticate,
  validate({ body: changePasswordSchema }),
  changePassword,
);
