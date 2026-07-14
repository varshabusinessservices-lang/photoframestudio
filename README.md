# Hyperlocal Personalized Commerce Platform

Sprint 1 foundation for the Version 2 architecture baseline.

This repository is intentionally limited to project foundation. It does not include authentication, products, orders, payments, production workflow, delivery workflow, or business logic.

## What Sprint 1 Contains

- Turborepo monorepo.
- pnpm workspace.
- Next.js customer web app.
- Next.js admin web app.
- NestJS API app.
- Worker app.
- Prisma ORM initialized with MySQL provider.
- Shared UI package.
- Shared types package.
- Shared config package.
- ESLint.
- Prettier.
- Husky.
- Commitlint.
- Environment variable validation.
- Local Docker MySQL setup.
- GitHub Actions CI.
- API health check endpoint.

## Folder Structure

```text
apps/
  admin-web/
  api/
  customer-web/
  worker/
packages/
  config/
  persistence/
  types/
  ui/
docs/
  setup/
infra/
  docker/
.github/
  workflows/
```

## Requirements

- Node.js 22.13.0 or newer.
- pnpm 11.13.0 or newer through Corepack.
- Docker Desktop or compatible Docker runtime.

## Quick Start

```bash
corepack enable
corepack prepare pnpm@11.13.0 --activate
pnpm install
cp .env.example .env
docker compose up -d mysql adminer
pnpm db:validate
pnpm db:generate
pnpm dev
```

## Local URLs

- Customer app: http://localhost:3000
- Admin panel: http://localhost:3001
- API health check: http://localhost:4000/health
- Adminer: http://localhost:8080

## Useful Commands

```bash
pnpm dev
pnpm build
pnpm lint
pnpm typecheck
pnpm format
pnpm format:check
pnpm db:validate
pnpm db:generate
pnpm db:migrate
pnpm db:studio
docker compose up -d mysql adminer
docker compose down
```

## Architecture Notes

- The repository follows the approved Version 2 modular monolith direction.
- Prisma is the database abstraction layer.
- MySQL is the Phase 1 database provider.
- PostgreSQL remains the Phase 2 provider target.
- Shared packages are isolated under `packages/`.
- App-specific behavior stays inside `apps/`.
- No business rules are hardcoded in Sprint 1.
- No database schema models are defined yet.
- The API exposes only `GET /health`.

See [docs/setup/development.md](docs/setup/development.md) for the detailed local setup guide.

