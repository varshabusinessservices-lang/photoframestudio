# Development Setup Guide

This guide covers the Sprint 1 local foundation setup.

## 1. Install Required Tools

Install Node.js 22.13.0 or newer.

Enable pnpm through Corepack:

```bash
corepack enable
corepack prepare pnpm@11.13.0 --activate
```

Install Docker Desktop or a compatible Docker runtime.

## 2. Install Dependencies

```bash
pnpm install
```

The repository uses pnpm workspaces and Turborepo.

## 3. Create Local Environment File

```bash
cp .env.example .env
```

Default database URL:

```text
mysql://commerce:commerce_password@localhost:3306/hyperlocal_commerce
```

## 4. Start Local MySQL

```bash
docker compose up -d mysql adminer
```

Adminer is available at:

```text
http://localhost:8080
```

## 5. Validate Prisma

```bash
pnpm db:validate
pnpm db:generate
```

Sprint 1 initializes Prisma only. It intentionally does not create business schema models.

## 6. Start Development Servers

```bash
pnpm dev
```

Local services:

```text
Customer app: http://localhost:3000
Admin panel:  http://localhost:3001
API health:   http://localhost:4000/health
```

## 7. Run Quality Checks

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
```

## 8. Commit Rules

Commits use Conventional Commits.

Examples:

```text
feat: add customer catalog shell
fix: correct api health response
chore: update workspace tooling
docs: update local setup guide
```

Husky runs staged formatting and linting before commits, and Commitlint validates commit messages.

## 9. Sprint 1 Boundaries

Allowed in Sprint 1:

- Project foundation.
- Tooling.
- App shells.
- Health check endpoint.
- Prisma initialization.
- Local Docker database.
- CI.
- Documentation.

Not allowed in Sprint 1:

- Authentication.
- Product catalog.
- Orders.
- Payments.
- Delivery logic.
- Production workflow.
- Business rules.
- Business database models.

