import { Router } from "express";
import { postReview } from "../controllers/review_controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireAccount } from "../middleware/require_role.js";
import { validate } from "../middleware/validate.js";
import { eventIdParamsSchema } from "../schemas/event_schema.js";
import { createReviewSchema } from "../schemas/review_schema.js";

export const reviewRoutes = Router();

reviewRoutes.post(
    "/events/:id/reviews",
    authenticate,
    requireAccount,
    validate({ params: eventIdParamsSchema, body: createReviewSchema }),
    postReview,
);
