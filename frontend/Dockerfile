FROM node:24-alpine AS base
WORKDIR /app
RUN chown node:node /app
USER node

COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node frontend/package.json frontend/
COPY --chown=node:node shared/package.json shared/
RUN npm ci --workspace=frontend --workspace=shared && npm cache clean --force
COPY --chown=node:node shared/ shared/
COPY --chown=node:node frontend/ frontend/

FROM base AS development
RUN npm run build:shared
ENV VITE_API_BASE_URL=http://localhost:3000/api
EXPOSE 5173
CMD ["npm", "run", "dev", "--workspace=frontend", "--", "--host", "0.0.0.0"]

FROM base AS build
ARG VITE_API_BASE_URL=/api
RUN npm run build:frontend

FROM nginx:stable-alpine AS production
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/dist/ /usr/share/nginx/html/
EXPOSE 80
