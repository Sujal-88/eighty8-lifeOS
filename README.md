# Eighty8 LifeOS

**Own your time. Protect your focus. Build your future.**

Eighty8 LifeOS is a private, owner-operated personal command centre. It starts with secure task capture and grows into a goal, priority, calendar and daily-review system.

## Requirements

- Node.js 20.9+
- npm
- Neon PostgreSQL (or local PostgreSQL)

## Local setup

1. Install dependencies:

   \`\`\`bash
   npm install
   \`\`\`

2. Copy \`.env.example\` to \`.env\` and configure the values.

   - \`DATABASE_URL\`: PostgreSQL connection string
   - \`AUTH_SECRET\`: random secret with at least 32 characters
   - \`OWNER_USER_ID\`: stable UUID for the owner
   - \`OWNER_EMAIL\`: owner login email
   - \`OWNER_PASSWORD_HASH\`: bcrypt hash (cost 12)
   - \`APP_TIMEZONE\`: defaults to Asia/Kolkata

   Generate an auth secret:

   \`\`\`bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   \`\`\`

   Generate a password hash:

   \`\`\`bash
   node -e "require('bcryptjs').hash('replace-with-a-strong-password',12).then(console.log)"
   \`\`\`

3. Apply the database migration:

   \`\`\`bash
   npm run db:migrate
   \`\`\`

4. Seed the owner, seven life dimensions and preferences:

   \`\`\`bash
   npm run db:seed
   \`\`\`

5. Start the app:

   \`\`\`bash
   npm run dev
   \`\`\`

   Open http://localhost:3000.

## AI task capture (Milestone 2)

The AI analysis adapter uses an OpenAI-compatible \`/chat/completions\` endpoint. The provider is intentionally configurable so model cost and quality can be compared before choosing one.

Configure these server-only variables:

- \`AI_BASE_URL\`: provider base URL, without the \`/chat/completions\` suffix
- \`AI_MODEL\`: exact model identifier
- \`AI_API_KEY\`: provider key, if required

Example shape only:

\`\`\`env
AI_BASE_URL="https://provider.example/v1"
AI_MODEL="provider-model-id"
AI_API_KEY="your-secret-key"
\`\`\`

No AI key is required for the rest of the application. Without AI configuration, the analysis endpoint returns a clear 503 response and existing task operations continue working.

### Task capture safety

- AI output is parsed and validated against a strict Zod schema.
- AI analysis only creates a draft; it does not write to the database.
- The owner can edit the title, description and scoring before approving.
- A task is persisted only after the explicit **Approve & save task** action.
- Deadlines are not to be invented; the model is instructed to use null unless the note gives an explicit date.
- API requests are authenticated and scoped to the signed-in owner.

## Current API

- \`POST /api/auth/login\`
- \`POST /api/auth/logout\`
- \`GET /api/tasks\`
- \`POST /api/tasks\`
- \`PATCH /api/tasks/:id\`
- \`DELETE /api/tasks/:id\` (soft delete)
- \`POST /api/ai/analyze-task\` (AI draft only; no persistence)

## Security notes

- Keep \`.env\` out of Git. Never put provider credentials in \`NEXT_PUBLIC_*\` variables.
- The owner account is provisioned from environment variables; there is no public signup.
- Task queries are scoped to the authenticated owner ID.
- Session cookie is HTTP-only, SameSite=Lax, and Secure in production.
- Add distributed rate limiting before public production exposure. Until then, do not expose the app publicly without an appropriate access-control layer.
- Treat AI output as untrusted input; server-side validation is mandatory.

## Verification

Run:

\`\`\`bash
npm run typecheck
npm run lint
npm test
npm run build
\`\`\`

These checks must pass locally before merging or deploying. Do not treat a successful GitHub commit as proof that the application has built or passed tests.

## Roadmap

1. Foundation: owner auth, database, task inbox.
2. Natural-language AI task capture with owner approval.
3. Goals, priorities and deterministic daily scheduling.
4. Google Calendar connection with approval-only writes.
5. Telegram capture and evening review.
