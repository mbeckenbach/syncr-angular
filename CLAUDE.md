# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Syncr is a prototype real-time todo app built as an Nx monorepo with two apps:
- `apps/syncr` — Angular 21 frontend (port 4200)
- `apps/syncr-backend` — NestJS 11 backend (port 3000)

Package manager is **pnpm**. Monorepo tooling is **Nx 22.5**.

## Common Commands

### Development (services run separately)

```bash
# Install dependencies
pnpm install

# Start infrastructure (PostgreSQL 16 on port 5433, ElectricSQL on port 3001)
npx nx serve infrastructure

# Push DB schema (Drizzle ORM)
npx nx db-push syncr-backend

# Seed database (admin user, etc.)
npx nx db-seed syncr-backend

# Serve backend (port 3000) — automatically runs db-push + db-seed
npx nx serve syncr-backend

# Serve frontend (port 4200)
npx nx serve syncr

# Lint all projects
pnpm exec nx run-many -t lint

# Lint single project
npx nx lint syncr
npx nx lint syncr-backend

# Reset database completely
npx nx stop infrastructure && docker volume rm syncr_pgdata
```

### Production (single `docker compose up`)

```bash
# Build and start everything (postgres, electric, backend, nginx on port 4200)
docker compose up --build

# First time only: push schema and seed from the host
npx drizzle-kit push --force
npx tsx apps/syncr-backend/src/db/seed.ts

# Reset database
docker compose down -v
```

Schema push and seed run from the host (not via `npx nx db-push`) because the Nx targets depend on `infrastructure:serve` which would conflict with the already-running Docker postgres. The host commands use `.env` which has `DATABASE_URL=...localhost:5433/...`, matching the exposed Docker port.

No test suites are configured yet.

## Architecture

### Authentication (better-auth)

Auth is handled by **better-auth** on both sides:
- **Backend**: `apps/syncr-backend/src/auth/auth.ts` configures better-auth with Drizzle adapter, email/password, and admin plugin. `auth.controller.ts` delegates all `/api/auth/*` routes to better-auth. `auth.guard.ts` extracts session via `fromNodeHeaders()`.
- **Frontend**: `apps/syncr/src/app/auth/auth-client.ts` creates the better-auth client. `auth.service.ts` wraps it in an Angular service using Signals (`userSignal`, computed `isLoggedIn`/`isAdmin`). `auth.interceptor.ts` handles 401 → redirect to `/login`.

Route guards: `authGuard`, `adminGuard`, `guestGuard` in `apps/syncr/src/app/auth/`.

### Real-time Sync (Electric SQL)

Electric SQL provides real-time data sync via Shape Streams:
- **Backend**: `apps/syncr-backend/src/electric/electric.controller.ts` proxies Electric requests, injecting the authenticated userId into the WHERE clause server-side (security boundary).
- **Frontend**: `apps/syncr/src/app/electric/electric.service.ts` subscribes to shapes and exposes todos as a Signal.

### Database (Drizzle ORM + PostgreSQL)

- Schema: `apps/syncr-backend/src/db/schema.ts` — tables: `user`, `session`, `account`, `verification`, `todo`
- Connection: `apps/syncr-backend/src/db/index.ts`
- Config: `drizzle.config.ts` (root)
- PostgreSQL runs on port **5433** (non-default to avoid conflicts)

### Backend (NestJS)

Entry: `apps/syncr-backend/src/main.ts` — sets global prefix `/api`, mounts better-auth before Express JSON parser. Modules: `TodoModule`, `AdminModule`, `ElectricModule`, `AuthModule`.

API routes:
- `/api/auth/*` — better-auth (sign-up, sign-in, sign-out, session)
- `/api/todos` — CRUD (GET, POST, PATCH `:id/toggle`, DELETE `:id`)
- `/api/admin/users` — list users (admin-only via `AdminGuard`)
- `/api/electric/v1/shape` — Electric proxy (auth-guarded, user-filtered)

### Frontend (Angular 21)

Uses standalone components, Signals for state, Reactive Forms, Tailwind CSS v4, and lazy-loaded routes (`app.routes.ts`). No NgRx — state lives in service Signals. HTTP mutations go through Angular `HttpClient`; reads come from Electric SQL subscriptions.

Routes: `/` (landing), `/login`, `/signup`, `/dashboard` (auth), `/admin` (admin).

### Docker Production Stack

`docker-compose.yml` runs the full stack: postgres, ElectricSQL, compiled backend, compiled frontend behind nginx — all on **port 4200** (must match the hardcoded `baseURL` in `apps/syncr/src/app/auth/auth-client.ts`).

- `docker/backend.Dockerfile` — multi-stage: builds backend with Nx/webpack, then runs `main.js` with production deps only
- `docker/nginx.Dockerfile` — multi-stage: builds Angular frontend with Nx, then serves via nginx with `/api/` reverse proxy to backend
- `docker/nginx.conf` — SPA fallback, API proxy with streaming support for Electric shape streams (`proxy_buffering off`)

The backend's `apps/syncr-backend/package.json` declares `tslib` as a dependency — webpack externalizes it but `generatePackageJson` doesn't detect it (injected by TypeScript `importHelpers`, not explicit imports).

### Environment

All env vars are in `.env` at the repo root: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `ELECTRIC_URL`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_NAME`.

The Docker compose uses `${VAR:-default}` syntax so it works without extra env files. Override via `.env.prod` (gitignored) or shell environment.
