FROM node:24-alpine
WORKDIR /app

RUN apk add --no-cache openssl
COPY package.json package-lock.json ./
COPY prisma/package.json prisma/
RUN npm ci --workspace=@idi-vun/migrations && npm cache clean --force

COPY prisma7.config.ts ./
COPY prisma/schema.prisma prisma/
COPY prisma/migrations/ prisma/migrations/

USER node
CMD ["./node_modules/.bin/prisma", "migrate", "deploy", "--config", "prisma7.config.ts"]
