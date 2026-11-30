# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS deps
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-bookworm-slim AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0 DATABASE_PATH=/app/data/zde.db
RUN useradd -r -u 1001 zde && mkdir -p /app/data && chown zde /app/data
COPY --from=build /app/public ./public
COPY --from=build --chown=zde /app/.next/standalone ./
COPY --from=build --chown=zde /app/.next/static ./.next/static
USER zde
EXPOSE 3000
VOLUME ["/app/data"]
CMD ["node", "server.js"]
