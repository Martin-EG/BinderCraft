# ADR 0001: Foundation decisions

Date: 2026-12-22. Status: accepted.

## Repository structure

The monorepo follows the PRD's `apps/` and `packages/` layout. Tokens and shared
UI live in a root `shared/` workspace package, as `CODE-RULES.md` and
`DESIGN-LIBRARY.md` require. It replaces the PRD's proposed `packages/ui`.

## Authentication

Supabase Auth will provide accounts and sessions. It is not integrated yet.
Whether Supabase also hosts PostgreSQL and private storage is still open.

## First delivery persistence

Binders and cards are stored in the browser through repository interfaces with
revision checks. An API implementation can replace them without changing
components. Clearing browser data deletes these binders.

## Template measurements

The 9, 6 and 4 pocket templates use nominal estimates and are marked
`unverified`. They are suitable for on-screen layout only. Print export must stay
unavailable until the pockets are measured and a physical fit test passes.

## Tooling constraints

- TypeScript stays on 6.0 until `typescript-eslint` supports 7.
- `styled-components` is the styling library, so the CSS Modules import shown in
  `CODE-RULES.md` is only an import-order example.
- Color tokens resolve to CSS variables, which prevents a theme flash and keeps
  components independent from the active mode.
