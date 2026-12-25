import { readFileSync } from "node:fs";
import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import { parse } from "yaml";

// pot je enaka iz src/routes in dist/routes
const specUrl = new URL("../../openapi.yaml", import.meta.url);
const openApiDocument = parse(readFileSync(specUrl, "utf8"));

export const docsRoutes = Router();

docsRoutes.use(
  "/docs",
  swaggerUi.serve,
  swaggerUi.setup(openApiDocument, {
    // žeton ostane shranjen tudi po osvežitvi strani
    swaggerOptions: { persistAuthorization: true },
  }),
);
