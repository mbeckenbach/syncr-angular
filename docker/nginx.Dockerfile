# --- Stage 1: Build ---
FROM node:22-alpine AS builder

WORKDIR /app

# Install pnpm via corepack
RUN corepack enable && corepack prepare pnpm@latest --activate

# Install dependencies first (layer cache)
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Copy source and config files needed for the build
COPY nx.json tsconfig.base.json ./
COPY apps/syncr ./apps/syncr

# Build the Angular frontend (production by default)
RUN pnpm exec nx build syncr

# --- Stage 2: Runtime ---
FROM nginx:alpine

# Remove default config
RUN rm /etc/nginx/conf.d/default.conf

# Copy custom nginx config
COPY docker/nginx.conf /etc/nginx/conf.d/syncr.conf

# Copy built Angular app from builder
COPY --from=builder /app/dist/apps/syncr/browser/ /usr/share/nginx/html/

EXPOSE 80
