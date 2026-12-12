# syntax=docker/dockerfile:1
# Production image: the API serves the built site and /api from one Node process.
#   docker build -t lutong-bahay .
#   npm run docker:up        (local run with Postgres, see docker-compose.yml)
# Railway builds this file (railway.json).

FROM node:26-alpine AS base
WORKDIR /app

# ── Install every dependency (cached until a package.json or the lockfile changes) ──
FROM base AS deps
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
RUN npm ci --no-audit --no-fund

# ── Type-check and build the site into apps/web/dist ──
FROM deps AS build
COPY . .
RUN npm run build

# ── Runtime: API production dependencies + shared code + built site, nothing else ──
FROM base AS runtime
ENV NODE_ENV=production
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
# --omit=optional too: Better Auth lists build tools (drizzle-kit, vite, …) as optional peers, which
# npm would otherwise install. The API needs no optional packages at runtime.
# (No BuildKit cache mounts: Railway's builder requires its own cache-id format for them.)
RUN npm ci --omit=dev --omit=optional --workspace @lutong-bahay/api --no-audit --no-fund && npm cache clean --force
# sharp (photo uploads) ships its native image library as optional packages, which the line above
# skips; copy exactly those from the install stage (same Alpine Linux, same versions from the lockfile).
COPY --from=deps /app/node_modules/@img node_modules/@img
# Fail the build (not the first upload) if sharp's native library didn't make it in.
RUN node -e "require('sharp')"

COPY packages/shared/src packages/shared/src
COPY apps/api/src apps/api/src
COPY apps/api/drizzle apps/api/drizzle
COPY --from=build /app/apps/web/dist apps/web/dist

USER node
EXPOSE 3000
# Railway uses its own health check (railway.json); this one is for `docker compose` and plain Docker.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT:-3000}/api/health" > /dev/null || exit 1

# Node runs the TypeScript directly (type stripping). Started as PID 1 so it receives SIGTERM
# and shuts down cleanly (see src/index.ts).
CMD ["node", "apps/api/src/index.ts"]
