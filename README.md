# Syncr

A real-time todo app with authentication and live sync. Todos update instantly across browser tabs and devices via ElectricSQL shape streams — no polling, no WebSockets, no manual refresh.

Built as an Nx monorepo with Angular 21 and NestJS 11.

## Features

- **Real-time sync** — Todos stream live from PostgreSQL via ElectricSQL. Changes appear instantly across all connected clients.
- **Email/password auth** — Sign up, sign in, sign out powered by better-auth. Sessions are cookie-based with automatic 401 handling.
- **Role-based access** — Users get the `user` role by default. Admins can view all registered users in a dedicated admin panel.
- **Todo CRUD** — Create, complete, and delete todos from a clean dashboard. Completed todos get a visual strikethrough.
- **Single-command deployment** — `docker compose up --build` runs the full stack (postgres, ElectricSQL, backend, frontend) behind nginx on one port.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Angular 21, Signals, Reactive Forms, Tailwind CSS v4 |
| Backend | NestJS 11, Express 5 |
| Auth | better-auth (email/password + admin plugin) |
| Database | PostgreSQL 16, Drizzle ORM |
| Real-time | ElectricSQL (shape streams) |
| Reverse proxy | nginx |
| Build | Nx 22.5, pnpm, webpack |

## Prerequisites

- Node.js 20+
- pnpm
- Docker

## Getting Started

### Option A: Docker (recommended)

Runs everything (postgres, ElectricSQL, backend, frontend) with a single command:

```sh
# Build and start all services
docker compose up --build

# First time only: push DB schema and seed (from host)
npx drizzle-kit push --force
npx tsx apps/syncr-backend/src/db/seed.ts
```

Open http://localhost:4200

To reset the database: `docker compose down -v`

### Option B: Development (services run separately)

```sh
# 1. Install dependencies
pnpm install

# 2. Start the backend (port 3000)
#    Automatically starts infrastructure (PostgreSQL + ElectricSQL), pushes schema, and seeds
npx nx serve syncr-backend

# 3. Start the frontend (port 4200)
npx nx serve syncr
```

Open http://localhost:4200

#### Running steps individually

```sh
# Start infrastructure only (PostgreSQL 16 on port 5433, ElectricSQL on port 3001)
npx nx serve infrastructure

# Push DB schema only
npx nx db-push syncr-backend

# Seed database only
npx nx db-seed syncr-backend

# Stop infrastructure
npx nx stop infrastructure
```

> Data is persisted in a Docker volume. To reset the database completely, run `docker compose down -v` (Docker) or `npx nx stop infrastructure && docker volume rm syncr_pgdata` (dev).

## Seed Data

The admin user is created automatically on serve. Credentials are configured in `.env`:

| Variable | Default |
|----------|---------|
| `SEED_ADMIN_EMAIL` | `admin@syncr.dev` |
| `SEED_ADMIN_PASSWORD` | `Admin123!` |
| `SEED_ADMIN_NAME` | `Admin` |

You can register additional users via the Sign Up page. All new users get the `user` role by default.

To add more seeders, create a file in `apps/syncr-backend/src/db/seeders/` and register it in `apps/syncr-backend/src/db/seed.ts`.

### Promoting a user to admin

```sql
UPDATE "user" SET role = 'admin' WHERE email = 'youruser@example.com';
```

## Database

| Setting | Value |
|---------|-------|
| Host | `localhost` |
| Port | `5433` |
| User | `syncr` |
| Password | `syncr` |
| Database | `syncr` |
| Connection string | `postgresql://syncr:syncr@localhost:5433/syncr` |

Connect with psql:

```sh
psql postgresql://syncr:syncr@localhost:5433/syncr
```

## Project Structure

```
apps/
  syncr/              # Angular 21 frontend (port 4200)
  syncr-backend/      # NestJS 11 backend (port 3000)
  infrastructure/     # Dev Docker Compose (postgres + electric only)
docker/
  backend.Dockerfile  # Multi-stage build for NestJS backend
  nginx.Dockerfile    # Multi-stage build for Angular + nginx
  nginx.conf          # Reverse proxy config (API + SPA)
docker-compose.yml    # Full production stack
```

## API Routes

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| `*` | `/api/auth/*` | better-auth (sign-up, sign-in, sign-out, session) | Public |
| `GET` | `/api/todos` | List user's todos | Required |
| `POST` | `/api/todos` | Create a todo | Required |
| `PATCH` | `/api/todos/:id/toggle` | Toggle todo completion | Required |
| `DELETE` | `/api/todos/:id` | Delete a todo | Required |
| `GET` | `/api/admin/users` | List all users | Admin |
| `GET` | `/api/electric/v1/shape` | ElectricSQL shape proxy (user-filtered) | Required |
