import { Router } from "express";
import {
    getInterests,
    getSimilarUsers,
    putInterests,
} from "../controllers/interest_controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireAccount } from "../middleware/require_role.js";
import { validate } from "../middleware/validate.js";
import { setInterestsSchema } from "../schemas/interest_schema.js";
import { paginationSchema } from "../schemas/pagination_schema.js";

export const interestRoutes = Router();

interestRoutes.use(["/users/me/interests", "/users/similar"], authenticate, requireAccount);

interestRoutes.get("/users/me/interests", getInterests);
interestRoutes.put("/users/me/interests", validate({ body: setInterestsSchema }), putInterests);
interestRoutes.get("/users/similar", validate({ query: paginationSchema }), getSimilarUsers);
