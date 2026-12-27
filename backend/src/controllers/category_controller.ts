import type { Request, Response } from "express";
import { listCategories } from "../services/category_service.js";

export async function getCategories(_request: Request, response: Response) {
    response.json({ categories: await listCategories() });
}
