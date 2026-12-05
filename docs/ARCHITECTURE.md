# Architecture — Milestone 1

## Request flow

Browser → Next.js App Router → Route Handler → session verification → Zod validation → Drizzle ORM → Neon PostgreSQL.

## Boundaries

- `src/app`: routes, layouts and route handlers.
- `src/components`: client-side interface.
- `src/db`: schema and database connection.
- `src/lib`: authentication and shared validation.
- `drizzle`: version-controlled SQL migrations.
- `scripts`: explicit operational tasks such as owner seeding.

## Identity and data ownership

The initial release is single-owner. An owner UUID is configured in the deployment environment. The login route compares the supplied email and bcrypt password hash against server-side configuration. A signed JWT session is stored in an HTTP-only cookie. Every task read/write is scoped to that owner UUID.

For future multi-user support, move identity provisioning to a full authentication provider and retain `user_id` scoping on every tenant-owned query.

## Deliberate omissions

AI extraction, priority ranking, scheduling, Google Calendar, Telegram and background processing are not part of Milestone 1. They will be introduced behind service boundaries in later milestones.
