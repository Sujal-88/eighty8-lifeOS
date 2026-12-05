# Eighty8 LifeOS

**Own your time. Protect your focus. Build your future.**

Milestone 1 foundation: authenticated owner workspace, Neon/PostgreSQL persistence, Drizzle schema and migrations, seven configurable life dimensions, preferences, and a working task inbox.

## Requirements

- Node.js 20.9+
- npm
- Neon PostgreSQL (or a local PostgreSQL instance)

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and configure:

   - `DATABASE_URL`: Neon connection string. Use the pooled URL for the app.
   - `AUTH_SECRET`: `openssl rand -base64 32`
   - `OWNER_USER_ID`: stable UUID for the owner
   - `OWNER_EMAIL`: owner login
   - `OWNER_PASSWORD_HASH`: bcrypt hash (cost 12)

   Generate a password hash:

   ```bash
   node -e "require('bcryptjs').hash('replace-with-a-strong-password',12).then(console.log)"
   ```

3. Apply the initial migration:

   ```bash
   npm run db:migrate
   ```

   The SQL migration is in `drizzle/0000_initial.sql`. For a first setup, the SQL can also be pasted into the Neon SQL Editor. Do not run both methods against the same empty database.

4. Seed the owner, preferences and life dimensions:

   ```bash
   npm run db:seed
   ```

5. Start the app:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

## Current scope

- Owner-only sign-in (no public registration)
- Signed, HTTP-only, same-site session cookie
- Authenticated, user-scoped task list/create/update/soft-delete API
- Minimal responsive command centre and task inbox
- Seven life dimensions stored as database rows
- Owner preferences stored in PostgreSQL

## API

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/tasks`
- `POST /api/tasks`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id` (soft delete)

## Security notes

- All credentials are server-only.
- The owner account is provisioned from environment variables; there is no public signup route.
- Task queries are scoped to the authenticated owner ID.
- Session cookie is HTTP-only and uses `SameSite=Lax`; production uses `Secure`.
- Add distributed rate limiting before public production exposure. For a single-owner V1, deploy behind the platform's protection until rate limiting is added.
- The initial migration includes check constraints for priority inputs and positive estimated duration.

## Milestone 1 acceptance checklist

- [ ] Configure Neon and environment variables
- [ ] Apply migrations and seed owner
- [ ] Verify owner sign-in and logout
- [ ] Create, list, update, complete and soft-delete tasks
- [ ] Verify unauthenticated API requests return 401
- [ ] Run `npm run typecheck`, `npm run lint`, `npm run build`

This is a starter implementation, not a claim that deployment or acceptance tests have already passed.
