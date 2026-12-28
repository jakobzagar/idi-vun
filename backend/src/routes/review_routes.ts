import { createReviewSchema, updateReviewSchema } from "@idi-vun/shared";
import { Router } from "express";
import {
    getReviews,
    patchReview,
    postReview,
    removeReview,
} from "../controllers/review_controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireAccount } from "../middleware/require_role.js";
import { validate } from "../middleware/validate.js";
import { eventIdParamsSchema } from "../schemas/event_schema.js";
import { paginationSchema } from "../schemas/pagination_schema.js";
import { reviewIdParamsSchema } from "../schemas/review_schema.js";

export const reviewRoutes = Router();

reviewRoutes.get(
    "/events/:id/reviews",
    validate({ params: eventIdParamsSchema, query: paginationSchema }),
    getReviews,
);
reviewRoutes.post(
    "/events/:id/reviews",
    authenticate,
    requireAccount,
    validate({ params: eventIdParamsSchema, body: createReviewSchema }),
    postReview,
);
reviewRoutes.patch(
    "/reviews/:id",
    authenticate,
    requireAccount,
    validate({ params: reviewIdParamsSchema, body: updateReviewSchema }),
    patchReview,
);
reviewRoutes.delete(
    "/reviews/:id",
    authenticate,
    requireAccount,
    validate({ params: reviewIdParamsSchema }),
    removeReview,
);
