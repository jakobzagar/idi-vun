import type {Request, Response} from "express";
import { checkDatabase } from "../services/health_service.js";

export async function getHealth(_request: Request, response: Response) {
try {
    await checkDatabase();
    response.json({ status: "ok" , database: "connected"});
}catch  {
    response.status(503).json({ status: "error" , database: "disconnected" });
}

}