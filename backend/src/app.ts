import cookieParser from "cookie-parser";
import express from "express";
import { attendanceRoutes } from "./routes/attendance_routes.js";
import { authRoutes } from "./routes/auth_routes.js";
import { categoryRoutes } from "./routes/category_routes.js";
import { commentRoutes } from "./routes/comment_routes.js";
import { eventRoutes } from "./routes/event_routes.js";
import { healthRoutes } from "./routes/health_routes.js";
import { interestRoutes } from "./routes/interest_routes.js";
import { photoRoutes } from "./routes/photo_routes.js";
import { reviewRoutes } from "./routes/review_routes.js";
import { userRoutes } from "./routes/user_routes.js";
import { errorHandler, notFoundHandler } from "./middleware/error_handler.js";
import { corsMiddleware } from "./middleware/cors.js";
import { docsRoutes } from "./routes/docs_routes.js";
export const app = express();

// število posrednikov pred strežnikom; brez tega bi si vsi uporabniki delili isti IP pri omejevanju
app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS ?? 0));

app.use(corsMiddleware);
app.use(express.json());
app.use(cookieParser());
app.use("/api",healthRoutes);
app.use("/api", authRoutes);
// pred userRoutes, sicer bi se similar obravnaval kot id v /users/:id
app.use("/api", interestRoutes);
app.use("/api", userRoutes);
app.use("/api", eventRoutes);
app.use("/api", attendanceRoutes);
app.use("/api", photoRoutes);
app.use("/api", commentRoutes);
app.use("/api", reviewRoutes);
app.use("/api", categoryRoutes);
app.use("/api", docsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);
