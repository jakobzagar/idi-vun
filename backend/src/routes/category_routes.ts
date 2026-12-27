import { Router } from "express";
import { getCategories } from "../controllers/category_controller.js";

export const categoryRoutes = Router();

categoryRoutes.get("/categories", getCategories);
