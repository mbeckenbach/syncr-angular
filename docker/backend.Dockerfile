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
COPY apps/syncr-backend ./apps/syncr-backend

# Build backend (webpack generatePackageJson creates package.json in dist)
RUN pnpm exec nx build syncr-backend

# --- Stage 2: Runtime ---
FROM node:22-alpine

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@latest --activate

# Copy webpack-generated package.json and root lockfile
COPY --from=builder /app/dist/apps/syncr-backend/package.json ./
COPY --from=builder /app/pnpm-lock.yaml ./

# Install only production dependencies
RUN pnpm install --prod

# Copy compiled application
COPY --from=builder /app/dist/apps/syncr-backend/main.js ./

EXPOSE 3000

CMD ["node", "main.js"]
