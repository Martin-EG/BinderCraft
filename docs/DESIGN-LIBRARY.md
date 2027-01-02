# Design Library

BinderCraft uses a shared React design library inspired by the structure of
GlamUI. The library provides reusable UI primitives and product surfaces with a
consistent visual language across the landing page, dashboard, binder
workspace, creative studio and account flows.

The library must remain independent from feature-specific business logic. It
may expose visual behavior, accessibility behavior and controlled interaction,
but it must not fetch product data or know about binder, card or billing
domains.

## 1. Token-first methodology

Token-first development is mandatory.

Every visual value must come from a design token. Components and feature styles
must not introduce raw visual values directly when an existing token can express
the requirement.

This applies to:

- Colors and semantic color states.
- Typography families, sizes, weights and line heights.
- Spacing and layout gaps.
- Border widths and radii.
- Shadows and elevation.
- Breakpoints and responsive behavior.
- Motion durations, easing and reduced-motion behavior.
- Opacity for disabled, muted, hidden and loading skeleton states.
- Binder-specific physical and visual dimensions where applicable.

New visual values must be added to the appropriate token layer first, reviewed
for naming and reuse, and then consumed by components. A component must never
become the source of truth for a reusable visual value.

## 2. Token layers

Use layered tokens so raw values are separated from meaning:

```text
Primitive tokens -> Semantic tokens -> Component tokens -> Components
```

### Primitive tokens

Primitive tokens contain raw scales and values, such as a color palette, spacing
scale, type scale, radius scale, shadow scale, breakpoint scale and motion
scale. Primitive names describe the value, not a particular component.

### Semantic tokens

Semantic tokens describe intent, such as `text.primary`, `surface.default`,
`border.focus`, `status.error.background` or `interactive.primary.hover`.
Components should prefer semantic tokens over primitive tokens.

### Component tokens

Component tokens describe a reusable component contract, such as button heights,
input padding or modal width. Use them only when a component needs a stable
visual value that cannot be expressed by existing semantic tokens.

## 3. Token usage rules

- Do not hardcode colors, spacing, typography, radii, shadows, breakpoints,
  opacity or motion values in component files.
- Do not use arbitrary CSS values to fix a local layout problem without first
  checking whether a token is missing or the component boundary is wrong.
- Do not reference primitive tokens in feature code when a semantic token exists.
- Keep token names clear, short and consistent with the design vocabulary.
- Export tokens through a single public entry point for the design library.
- Extend token types when adding a new theme value so invalid token names fail
  during type checking.

## 4. Theme structure

The theme is composed from the token layers and is the only source consumed by
shared styling primitives. It must support future themes without requiring
feature components to change their markup or business logic.

Light and dark themes are required from the beginning. Both themes must expose
the same semantic token contract. Components must consume semantic tokens rather
than branching on the active theme or using theme-specific raw values.

The recommended organization is:

```text
shared/
  design/
    tokens/
      palette.ts
      colors.ts
      spacing.ts
      typography.ts
      radius.ts
      shadows.ts
      breakpoints.ts
      motion.ts
      opacity.ts
      index.ts
    theme.ts
```

Binder physical dimensions may have a dedicated `geometry.ts` token module when
they are shared by the 2D editor, 3D viewer and print preview.

## 5. Component organization

Each reusable component has one responsibility and lives in its own directory.
Use the following structure when applicable:

```text
shared/ui/ComponentName/
  ComponentName.tsx
  ComponentName.styles.ts
  ComponentName.types.ts
  ComponentName.test.tsx
  ComponentName.stories.tsx
  index.ts
```

Styles, types, tests and stories must remain separate from the component when
they are substantial enough to justify their own file. Components consume the
theme and tokens; they do not define independent visual systems.

Every shared UI component must have a Storybook story covering its primary
variants and important interactive or accessibility states.

## 6. Styling technology

BinderCraft must use `styled-components` for shared UI and feature styling. This
matches the GlamUI reference architecture and provides typed theme access,
token-driven variants, responsive styles and isolated component styles.

All styled components must consume the shared theme and token layers. Do not
define independent theme values or raw visual scales inside a component's style
file. Keep complex styling decisions in named variants or theme helpers rather
than embedding large conditional expressions in template literals.

## 7. Component API rules

- Prefer controlled, explicit props over hidden state.
- Use variants for intentional visual states instead of ad hoc style props.
- Keep variant names semantic, such as `primary`, `secondary`, `danger`,
  `compact` or `quiet`.
- Define component props in a separate `.types.ts` file when the component has a
  meaningful public API.
- Expose accessible names, keyboard behavior, focus states and disabled or
  loading states where the interaction supports them.
- Do not add product-specific labels, copy, data fetching or domain state to a
  shared component.

## 8. Visual states and accessibility

Every interactive component must define and test its relevant states:

- Default.
- Hover or pointer interaction.
- Focus-visible.
- Pressed or selected.
- Disabled.
- Loading, when applicable.
- Error or invalid, when applicable.
- Reduced motion, when animated.

Focus indicators must remain visible and meet the project's contrast
requirements. Motion must respect the user's reduced-motion preference.

## 9. Automated token enforcement

ESLint must reject hardcoded visual values in component and feature styles when
an equivalent token is required. The lint configuration should enforce this
through the strongest available combination of rules, restricted CSS syntax,
custom lint rules and typed theme access.

Exceptions must be explicit, rare and documented in the lint configuration.
Token additions must be made in the token layer before the consuming component
is implemented.

## 10. Reference boundary

GlamUI is an architectural reference for token organization, theme composition,
component isolation and reusable UI structure. Its existing values, naming,
dependencies and instructions are not automatically BinderCraft requirements.
BinderCraft follows this document and its PRD when the two differ.
