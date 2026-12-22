# ADR 0001: Foundation decisions

Date: 2026-12-22. Status: accepted.

## Repository structure

The monorepo follows the PRD's `apps/` and `packages/` layout. Tokens and shared
UI live in a root `shared/` workspace package, as `CODE-RULES.md` and
`DESIGN-LIBRARY.md` require. It replaces the PRD's proposed `packages/ui`.

## Authentication

Supabase Auth provides accounts and sessions. ADR 0003 covers the integration and
database.

## First delivery persistence

Superseded by ADR 0003. Binders and cards were first stored in the browser through
repository interfaces; those interfaces now read and write Supabase.

## Template measurements

The 9, 6 and 4 pocket templates use nominal estimates and are marked
`unverified`. ADR 0002 limits their print export to labeled test prints until a
physical fit test passes.

## Tooling constraints

- TypeScript stays on 6.0 until `typescript-eslint` supports 7.
- `styled-components` is the styling library, so the CSS Modules import shown in
  `CODE-RULES.md` is only an import-order example.
- Color tokens resolve to CSS variables, which prevents a theme flash and keeps
  components independent from the active mode.
