# syntax=docker/dockerfile:1
#
# Single-container build: the Express API also serves the built React app, so
# one service on any container host (Railway, Render, Fly.io, Cloud Run, ...)
# runs the whole thing. Build context is this folder (finance-tracker/).

# ---- Stage 1: build the React frontend ----
FROM node:20-bookworm-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
# Same-origin API by default. Override with --build-arg VITE_API_URL=... if the
# API lives on a different origin.
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# ---- Stage 2: backend runtime ----
FROM node:20-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app

# Prisma's query engine needs OpenSSL, which the slim image doesn't ship.
RUN apt-get update -y \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# The schema must be present before `npm ci` because the postinstall script
# runs `prisma generate`.
COPY --chown=node:node backend/package*.json ./
COPY --chown=node:node backend/prisma ./prisma
RUN npm ci --omit=dev

COPY --chown=node:node backend/src ./src
COPY --from=frontend-build --chown=node:node /app/frontend/dist ./public

USER node
EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||4000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

# Applies any pending database migrations, then starts the server.
CMD ["npm", "run", "start:prod"]
