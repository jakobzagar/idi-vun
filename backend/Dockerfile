FROM node:24-alpine AS base
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json backend/
COPY shared/package.json shared/

RUN mkdir backend/uploads && chown node:node backend/uploads
ENV PORT=3000
EXPOSE 3000
HEALTHCHECK --timeout=5s --start-period=10s \
    CMD wget -qO- "http://127.0.0.1:$PORT/api/health" || exit 1

FROM base AS development
ENV NODE_ENV=development
RUN apk add --no-cache openssl
RUN npm ci --workspace=backend --workspace=shared && npm cache clean --force

COPY prisma7.config.ts ./
COPY prisma/ prisma/
RUN npx prisma generate --config prisma7.config.ts --generator client
COPY shared/ shared/
RUN mkdir shared/dist && chown node:node shared/dist
COPY --chown=node:node backend/ backend/

USER node
CMD ["npm", "run", "dev:backend"]

FROM development AS build
USER root
RUN npm run build:backend

FROM base AS production
ENV NODE_ENV=production
RUN npm pkg delete devDependencies --workspace=backend
RUN npm ci --workspace=backend --omit=dev && npm cache clean --force

WORKDIR /app/backend
COPY --from=build /app/shared/dist /app/shared/dist
COPY --from=build /app/backend/dist ./dist
COPY backend/openapi.yaml ./

USER node
CMD ["node", "dist/server.js"]
