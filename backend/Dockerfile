FROM node:24-bookworm-slim AS base
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json backend/

FROM base AS build
RUN apt-get update && apt-get install -y --no-install-recommends openssl
RUN npm ci --workspace=backend --no-audit --no-fund
COPY prisma7.config.ts ./
COPY prisma/schema.prisma prisma/
RUN npm exec --offline -- prisma generate --config prisma7.config.ts --generator client
COPY backend/tsconfig.json backend/
COPY backend/src/ backend/src/
RUN npm run build:backend

FROM base AS runtime
ENV NODE_ENV=production PORT=3000
RUN npm ci --workspace=backend --omit=dev --no-audit --no-fund \
    && npm cache clean --force \
    && mkdir backend/uploads \
    && chown node:node backend/uploads
COPY --from=build /app/backend/dist/ backend/dist/
COPY backend/openapi.yaml backend/
WORKDIR /app/backend
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:' + process.env.PORT + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["node", "dist/server.js"]
