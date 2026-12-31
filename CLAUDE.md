# BinderCraft Agent Guide

## Project context

BinderCraft is a responsive web application for planning, arranging and
designing physical trading-card binders. The product includes a 2D binder
editor, an interactive 3D binder viewer, a layered creative studio, AI-assisted
extended art, print-ready exports and private sharing.

Read these documents before making changes:

- `docs/PRD.md` — product requirements and architecture direction.
- `docs/CODE-RULES.md` — mandatory code organization and implementation rules.
- `docs/DESIGN-LIBRARY.md` — shared UI, tokens and styling rules.
- `docs/TESTING.md` — mandatory test strategy and release gates.

## Non-negotiable implementation rules

- Give every file, component, hook, selector, store, type module and utility one
  primary responsibility.
- Keep every `.tsx` file containing React components at or below 150 lines.
- Keep complex rendering decisions outside returned JSX in clearly named values.
- Follow the flow `Data layer -> Hooks -> Components`.
- Keep types in the separate `types/` directory.
- Put reusable cross-feature code and shared UI in `shared/`.
- Do not duplicate existing functions, hooks, selectors, utilities or components.
- Alphabetize imports within groups and separate groups with exactly one blank
  line.
- Use `styled-components` for styling and consume the shared theme and tokens.
- Use token-first development for every visual value; do not hardcode visual
  values in components when a token should express them.
- Support both light and dark themes through the same semantic token contract.
- Add a Storybook story for every shared UI component.
- Avoid comments. If a comment is essential, keep it to two lines or fewer and
  explain the reason or constraint rather than restating the code.

## Working method

1. Read the relevant product and project rules before editing.
2. Search the existing code for reusable logic before creating new code.
3. Keep domain logic, data access, hooks, components and shared UI in their
   defined boundaries.
4. Add or update tests with every behavior change.
5. Write tests before or alongside the implementation; never defer them to a
   later change. Every component, hook and function must have its own test file,
   and implementation and tests must be committed together.
6. Run the narrowest relevant validation first, then the full project checks.
7. Do not weaken tests, lint rules or type checks to make a change pass.
8. Preserve unrelated user changes and avoid destructive operations.

## Git workflow contract

- Push every change or feature through a new branch and open a pull request.
  Never commit or push directly to `main`.
- Name branches `{scope}/{short-description-of-changes}`, in lowercase words
  joined by hyphens: `feature/add-card-pricing`.
- Write every commit message as `scope(area): Short description`:
  `fix(binders): Fix layout of binder view`.
- Use one of these scopes for both branches and commits: `feature`, `fix`,
  `chore` or `docs`.
- Use the part of the product or repository that changes as the commit area,
  such as `binders`, `studio` or `ci`.

### Review before the pull request

- A request for a feature or fix includes its delivery. When the implementation
  is complete, run the `deliver` skill in `.claude/skills/deliver/SKILL.md` in the
  same turn, without asking or offering it first.
- This rule is the user's standing permission to create the branch, commit, push
  it and open the pull request. Skip the delivery only when the user asks for it.
- The `reviewer` agent must approve the commit before the pull request is opened.
- Agents that cannot run Claude Code skills must follow the same steps, with an
  independent review in place of the `reviewer` agent.

### PR description

Every pull request description uses these sections, in this order:

1. **What** — a short summary of what the pull request is about.
2. **Why** — the reason for the pull request.
3. **What changed** — the files and logic that were added, changed or removed.
4. **Testing** — how the change was verified as safe. Report only checks that
   were run, with their results.
5. **Test plan** — bullet points with the steps another person or agent can
   follow to verify the change in a code review. Include it when the change
   needs manual verification.
6. **Screenshots** — images of the result, when the change is visual.

Omit **Test plan** or **Screenshots** when they do not apply; the other sections
are required. Update the description when later commits make it outdated.

### Pull request follow-up

These rules apply to Claude and any other agent that opens or updates a pull
request:

- Keep watching the pull request until it is merged or closed. Use the tool's
  own monitor, such as Auto-fix in the Claude app, when one is available.
- Fix failing checks, merge conflicts and valid review comments without waiting
  to be asked, then push the fix to the same branch.
- Fix the cause of a failure and follow the working method above.
- Resolve conflicts by merging `main` into the branch. Never force-push.
- Ask the user when a fix needs a product decision or goes beyond the scope of
  the pull request.
- Leave the merge to the user.

## High-risk areas

Give additional care and explicit tests to:

- Front/back face identity and pocket numbering.
- Millimeter, pixel, PDF-point and 3D coordinate transforms.
- 2D/3D parity and WebGL fallback behavior.
- Artwork crops, gap compensation and reserved-card exclusion.
- Print dimensions, PDF manifests and physical fit.
- Credit reservations, ledger invariants and idempotency.
- Authorization, signed asset URLs and share revocation.
- AI generation review, retries and duplicate-charge prevention.

## Completion standard

A change is complete only when its implementation, tests, accessibility behavior,
documentation and relevant validation all agree with the project rules.
