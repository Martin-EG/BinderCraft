# BinderCraft

Plan and arrange physical trading-card binders.

## Setup

Requires Node 24 and pnpm 12.

```bash
pnpm install
pnpm dev
```

The app runs at http://localhost:3000. Binders are saved only in the current browser.

## Commands

| Command                       | Purpose                                            |
| ----------------------------- | -------------------------------------------------- |
| `pnpm validate`               | Format, lint, types, coverage and production build |
| `pnpm test`                   | Unit, integration and component tests              |
| `pnpm build && pnpm test:e2e` | Browser and accessibility tests                    |
| `pnpm storybook`              | Shared UI at http://localhost:6006                 |

To run browser tests with an installed Chrome, set `PLAYWRIGHT_CHANNEL=chrome`.

## Structure

- `apps/web`: Next.js application and binder feature.
- `packages/geometry`: millimeter, pixel, point and crop calculations.
- `packages/domain`: binder rules, templates and commands.
- `packages/print`: sheet layout, PDF, PNG metadata, ZIP and manifest.
- `packages/contracts`: validation schemas for stored and exchanged data.
- `packages/config`: ESLint configuration and project rules.
- `shared`: design tokens, themes and reusable UI.

Read `CLAUDE.md` and `docs/` before contributing. Decisions are in `docs/adr/`.
