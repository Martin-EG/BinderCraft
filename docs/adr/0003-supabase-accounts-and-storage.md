# ADR 0003: Supabase accounts and storage

Date: 2026-12-22. Status: accepted.

## Context

ADR 0001 chose Supabase Auth and left the database open. The product owner chose
one Supabase project for both. There is no API server yet.

## Decisions

- The browser uses the Supabase API with the publishable key. PostgreSQL enforces
  access through grants and row level security. This replaces the Fastify and
  Prisma layer for binder data until a server workload needs it.
- Clients can read their own records, add cards and delete binders. Every binder
  save goes through `save_binder`, which checks owner, revision, template, leaf
  count, pocket range and card ownership in one transaction.
- A repeated save with identical content returns the stored revision, so a lost
  response is not reported as a conflict.
- Leaves and faces keep their identity across saves. Placements are replaced.
- `src/proxy.ts` verifies the session on each page. It is a convenience; the
  database is the security boundary.
- Session cookies are readable by JavaScript because the browser calls Supabase
  directly. Script injection prevention therefore matters; do not render raw HTML.
  In production they are `Secure`, so they are only sent over HTTPS.
- Binders from older browser storage are copied only on request, with new
  identities. The originals stay in the browser.
- Database tests run the real migrations on PGlite. E2E tests use the same
  database behind a small stand-in for the Supabase HTTP API.

## Known gaps

- Email links must open in the browser that requested them (PKCE).
- The built-in Supabase email service is for testing. Configure custom SMTP before
  inviting users, as `docs/HOSTING.md` explains. Production uses Resend.
- Migrations were applied through the SQL Editor. Before using `supabase db push`,
  run `supabase migration repair --status applied 20261222190000 20261222230000`.
- Leaving the workspace while offline can lose the last unsaved edit. Closing the
  tab shows a warning.
- Backups are not configured.
