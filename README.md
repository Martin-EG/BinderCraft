# BinderCraft

Plan and arrange physical trading-card binders.

## Setup

Requires Node 24 and pnpm 12.

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local
pnpm dev
```

Set the Supabase project URL and publishable key in `.env.local`. Never use a secret
or `service_role` key. For a new project, run the files in `supabase/migrations` and
allow `http://localhost:3000/**` in Authentication > URL Configuration.

The app runs at http://localhost:3000. The card catalog uses the public TCGdex API and
needs no key. Read `docs/adr/0006-pokemon-card-catalog.md` before a public launch.

To put the app online, follow `docs/HOSTING.md`.

## Commands

| Command          | Purpose                                                          |
| ---------------- | ---------------------------------------------------------------- |
| `pnpm validate`  | Format, lint, types, coverage and production build               |
| `pnpm test`      | Unit, integration and component tests                            |
| `pnpm test:e2e`  | Browser and accessibility tests, without a real Supabase project |
| `pnpm storybook` | Shared UI at http://localhost:6006                               |

To run browser tests with an installed Chrome, set `PLAYWRIGHT_CHANNEL=chrome`.

## Structure

- `apps/web`: Next.js application and account, binder, card catalog and photo, artwork and 3D
  viewer features.
- `packages/geometry`: millimeter, pixel, point and crop calculations.
- `packages/domain`: binder rules, templates and commands.
- `packages/print`: sheet layout, PDF, PNG metadata, ZIP and manifest.
- `packages/contracts`: validation schemas for stored and exchanged data.
- `packages/config`: ESLint configuration and project rules.
- `supabase`: database migrations, access rules and their tests.
- `shared`: design tokens, themes and reusable UI.

Read `CLAUDE.md` and `docs/` before contributing. Decisions are in `docs/adr/`.
