# Code Rules

These rules are mandatory for BinderCraft source code. Automated rules must be
enforced by ESLint and must fail the validation workflow when violated.

## 1. Responsibility boundaries

Every file, component, hook, selector, store, type module and utility must have
one primary responsibility.

The application follows this flow:

```text
Data layer -> Hooks -> Components
```

### Data layer

The data layer contains selectors, stores, API access and data transformations.
Types are kept in a separate `types/` directory. Components must not bypass the
data layer by directly calling APIs or reading stores when a hook can provide
the required interface.

Components may import pure functions and constants from `data/`. They must not import
stores, repositories, clients or other modules that read or change state. ESLint
recognizes those modules by name: `fetch*`, `*Archive`, `*Client`, `*Provider`,
`*Repository`, `*Source`, `*Storage` and `*Store`. Pure `to*` converters are exempt.

### Hooks

Hooks consume data-layer functions and expose state, derived data or behavior to
components. Complex component logic must be moved into a focused custom hook or
utility.

### Components

Components consume hooks and focus on presentation and user interaction. A
component must not become a container for data access, domain transformations
and unrelated UI responsibilities at the same time.

## 2. Component file size

Every `.tsx` file that contains one or more React components must contain no
more than 150 lines. Exceeding this limit is an ESLint failure.

When a component approaches the limit, split it by responsibility. Move complex
logic into a custom hook, extract reusable UI into a component, or move shared
behavior into a focused utility.

The limit applies only to `.tsx` files containing React components. It does not
apply to non-component TypeScript files, documentation, configuration or
generated files.

## 3. JSX and rendering preparation

Keep returned JSX declarative and easy to scan. Do not put complex conditional
rendering or repeated rendering decisions directly inside the returned JSX.
Prepare those values before `return` using clearly named variables.

```tsx
const subtitleElement = subtitle
  ? <h2>{subtitle}</h2>
  : null;

return (
  <>
    <h1>Hello</h1>
    {subtitleElement}
  </>
);
```

Simple expressions remain acceptable when they improve readability. Extract
logic when an expression becomes difficult to understand, contains multiple
conditions, or is reused.

## 4. Naming

Names must clearly and briefly describe the purpose of a variable, function,
hook, component, type, selector, store or file.

Avoid vague names such as `data`, `item`, `thing`, `helper` or `temp` unless the
scope makes the meaning genuinely unambiguous. Names should use the project's
established naming convention and domain vocabulary consistently.

## 5. Shared logic

Do not duplicate functions, hooks, selectors, utilities or components. Before
adding shared logic, search for an existing implementation and extend or reuse
it when appropriate.

Reusable cross-feature code belongs in `shared/`. Feature-specific code stays
with its feature and must not be placed in `shared/` merely to shorten an
import path.

`shared/` must not depend on Next.js, the application's translations or the domain
packages. Reusable code that needs one of them belongs in
`apps/web/src/features/common/`, which must not import another feature.

Dependencies between features go one way: `share`, `benchmark`, `binder`, `viewer`, `artwork`,
`cards`, `images`, `common`. A feature never imports one that comes before it. The state
of the open binder lives in `workspace`, which imports no other feature. A page in `app/`
combines features that must not import each other. The `feature-dependencies` rule lists
what each feature may import, also in tests, and rejects a feature that is not listed.

## 6. Shared UI

Reusable UI components must be separate from feature-specific components.

Shared UI components:

- Live in `shared/`.
- Must remain reusable across features.
- Must not contain feature-specific data fetching or business logic.
- May receive data and behavior through explicit props.

Feature components may compose shared UI, but shared UI must not depend on a
feature component.

## 7. Import order

Imports must be alphabetically ordered within each group. Use exactly one blank
line between groups, with this order:

1. External packages.
2. Internal absolute imports.
3. Relative imports.
4. Styles and assets.

ESLint must enforce import ordering and reject imports that violate this rule.

```tsx
import { useMemo } from 'react';
import { useBinder } from '@features/binder/hooks/useBinder';
import { Button } from '@shared/ui/Button';
import { BinderCard } from './BinderCard';

import styles from './BinderWorkspace.module.css';
```

## 8. ESLint enforcement

ESLint must be enabled for the project and must run in local development and
continuous integration. The validation workflow must fail when a mandatory
code rule is violated.

At minimum, ESLint must enforce:

- The 150-line limit for component-containing `.tsx` files.
- Alphabetical imports grouped with one blank line between groups.
- The project's TypeScript and React rules.
- No unused variables or imports.
- Consistent hooks usage.
- The layer direction: `types/` imports no other layer, `data/` imports no hooks or
  components, and `hooks/` imports no components.
- No direct store, repository or client access from components.
- The direction of dependencies between features.

Rules that cannot be reliably automated, such as single responsibility,
remain mandatory and must be checked during code review.

## 9. Comments

Avoid comments by default. Code must communicate its intent through clear names,
small responsibilities and simple control flow.

Add a comment only when the reason cannot be expressed clearly in the code. A
necessary comment must be no longer than two lines and must explain the reason
or constraint, not repeat what the code does.

Do not use comments to preserve dead code, narrate obvious statements or work
around unclear naming. Remove stale comments when the related implementation
changes.

## 10. User-facing text

- Add every text to both `apps/web/src/i18n/en.ts` and `es.ts`.
- Read texts with `useMessages` in components and hooks. Pass `messages` as the first
  argument to other functions.
