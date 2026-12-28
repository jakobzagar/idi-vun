import { createCommentSchema } from "@idi-vun/shared";
import { Router } from "express";
import { getComments, postComment, removeComment } from "../controllers/comment_controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireAccount } from "../middleware/require_role.js";
import { validate } from "../middleware/validate.js";
import { commentIdParamsSchema } from "../schemas/comment_schema.js";
import { paginationSchema } from "../schemas/pagination_schema.js";
import { photoIdParamsSchema } from "../schemas/photo_schema.js";

export const commentRoutes = Router();

commentRoutes.get(
    "/photos/:id/comments",
    validate({ params: photoIdParamsSchema, query: paginationSchema }),
    getComments,
);
commentRoutes.post(
    "/photos/:id/comments",
    authenticate,
    requireAccount,
    validate({ params: photoIdParamsSchema, body: createCommentSchema }),
    postComment,
);
commentRoutes.delete(
    "/comments/:id",
    authenticate,
    requireAccount,
    validate({ params: commentIdParamsSchema }),
    removeComment,
);
