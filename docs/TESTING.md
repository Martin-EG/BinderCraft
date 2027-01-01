# Testing Rules

Testing is required for every production feature and must protect the product's
critical promise: users can arrange a binder, design artwork and export pieces
that match the selected physical template.

Tests must be reliable, deterministic and easy to run locally. The test suite
must validate behavior and public contracts rather than implementation details.

## 1. Testing tools

Use the following tools unless an approved architectural decision replaces one:

- **Vitest** for unit and integration tests.
- **React Testing Library** for component behavior and user interaction.
- **Playwright** for end-to-end, browser and responsive-flow tests.
- **Storybook** for shared UI states and visual review.
- An approved visual-regression tool for component and layout screenshot tests.

## 2. Test layers

### Unit tests

Unit tests cover deterministic logic without rendering the application or
calling external services. At minimum, test:

- Template indexing and front/back navigation.
- Pocket numbering and placement invariants.
- Millimeter, pixel, PDF-point and 3D coordinate transforms.
- Crop rounding, gap compensation and reserved-slot exclusion.
- Layer transforms, masks and alignment calculations.
- Credit reservation, capture, release and ledger invariants.
- Campaign date, cap and eligibility rules.
- Quotas, idempotency keys and state transitions.

### Integration tests

Integration tests verify multiple modules together at their real boundaries.
They must cover:

- Authorized reads and scoped signed URLs.
- Atomic placement moves, swaps and populated-leaf deletion.
- Revision conflicts and safe retry behavior.
- Duplicate generation and export requests.
- Concurrent redemptions competing for the final campaign slot.
- Duplicate redemption by the same account.
- Expiration boundaries and deactivated campaigns.
- Failed or canceled AI credit reservations.
- Duplicate billing webhooks.
- Asset and data cleanup behavior.

External providers must be mocked at integration boundaries. Do not mock the
domain logic being tested.

### Component tests

Component tests use React Testing Library and interact with components as a
user would. Test accessible roles, names, visible states, keyboard behavior,
focus behavior and emitted actions. Avoid asserting private state, internal
implementation functions or incidental DOM structure.

Every shared UI component must have Storybook coverage for its primary variants
and important interactive, loading, error, disabled and accessibility states.

### End-to-end tests

Playwright tests must cover the critical user journeys across supported browser
and viewport configurations:

1. Create a binder from a template.
2. Search for a card and upload a card image.
3. Place, move, swap and remove cards.
4. Turn pages and switch between 2D and 3D views.
5. Create and edit artwork across multiple pockets.
6. Export artwork and reopen the saved project.
7. Redeem a promotional credit code.
8. Generate, review and apply an approved master when the integrated workflow
   is enabled.
9. Create, view and revoke a shared binder link.

## 3. Visual and output testing

Visual tests are required for representative 2×2, 3×2 and 3×3 artwork
layouts. Include checkerboard or equivalent fixtures to confirm alignment across
pockets and seams.

Golden-image tests must verify that the same master, transforms and crops
produce stable output. Include transparent and opaque masks, reserved anchors,
rotation, scaling and text alignment. Assertions must use a defined raster
tolerance rather than relying on exact byte equality when rendering libraries
introduce harmless differences.

Test representative page bending, page reversal, pocket placement and toploader
rendering. The 3D renderer must never become the only way to test or access the
underlying logical placement state.

Screenshot tests live in `apps/web/e2e/visual`. They compare whole screens in light and
dark, on desktop and mobile. Artwork layouts, the 3D view and printed inserts do not
depend on the screen, so they are compared once. Every Storybook story of a shared
component is compared in light and dark. Browsers draw differently on each system, so
the reference images come only from the Playwright Docker image that CI uses:

- `pnpm test:visual` compares the screens and saves differences in
  `apps/web/test-results`.
- `pnpm test:visual:update` replaces the reference images after an intended change.
  Review every changed image before committing it.
- A new story fails until its reference images are created. When a story is renamed or
  removed, delete its old images.
- Add `--project=components` to run only the shared components.
- Use content that looks the same in every run. Cards without a picture get a color
  from their random identifier, so use catalog cards.
- When Playwright is updated, update the image version in the CI workflow and create the
  reference images again.

## 4. Print and PDF testing

PDF tests must inspect physical media coordinates, trim dimensions, crop marks,
printable margins, calibration lines, labels and output manifests. Test both A4
and US Letter output.

Assert that:

- PDF dimensions are expressed in exact physical points.
- Trim dimensions remain unchanged when bleed is enabled.
- Reserved cards are excluded from insert artwork.
- Unselected pockets and holes are not exported.
- The ZIP contains the approved master, inserts, map, preview and manifest.
- The manifest identifies the template version, print profile and slot indexes.

Every supported print profile requires physical acceptance testing. Print the
test panel on a real printer, measure it with a ruler, cut it and insert it into
the target binder. A profile remains unavailable until it passes the defined
physical fit and continuity checks.

## 5. Accessibility testing

Shared UI and critical flows must include automated accessibility checks and
manual keyboard verification. Test:

- Keyboard navigation and visible focus.
- Accessible names and roles.
- Focus management for dialogs and menus.
- Form labels, validation and error announcements.
- Contrast for light and dark themes.
- Reduced-motion behavior.
- The accessible 2D fallback when WebGL is unavailable.

The core experience targets WCAG 2.2 AA.

## 6. Performance testing

Performance tests must cover repeated browsing of a 20-leaf binder, zooming,
switching between 2D and 3D, page turns, mobile memory and thermal behavior,
concurrent high-resolution exports and queue load.

ADR 0005 describes the `/performance` page, which measures a 20-leaf binder on a real
device.

Use the PRD targets as release signals:

- Aim for 60 FPS on representative desktop hardware during page turns.
- Aim for at least 30 FPS on representative midrange mobile hardware.
- Make the 2D editor usable before the lazy 3D bundle and textures finish
  loading.
- Measure export duration, queue age and worker resource usage.

## 7. AI and provider evaluation

AI generation must be evaluated with a versioned, human-reviewed set covering
standard and full-art cards, varied anchor positions, environmental styles and
mask modes.

Track anchor exclusion, extra-subject failures, composition quality, cost,
latency and regeneration frequency. Automated image checks are probabilistic;
they do not replace user review before export.

Catalog and AI provider tests must run through adapters and include coverage,
latency, failure, timeout, retry and permission scenarios.

## 8. Test quality rules

- Every bug fix must include a regression test when the behavior is testable.
- Tests must be isolated, deterministic and independent of execution order.
- Use named fixtures, builders and factories for complex binder, design and
  credit data.
- Do not depend on production data, real user accounts or uncontrolled network
  services in automated tests.
- Do not use arbitrary sleeps; wait for observable state or a bounded condition.
- Keep test setup smaller than the behavior it verifies.
- Prefer one meaningful assertion group per behavior.
- Do not delete or weaken a failing test without documenting the changed
  requirement.

## 9. Coverage and execution

Coverage thresholds must be defined in the test configuration before production
release. Track line, branch, function and statement coverage, with stricter
expectations for geometry, print, credits, authorization and other high-risk
domain modules.

The validation workflow must run:

- Linting and type checking.
- Fast unit and component tests on every change.
- Integration tests on every change affecting application or server behavior.
- End-to-end and accessibility tests in CI.
- Visual regression tests when shared UI, layout or rendering changes.
- Physical acceptance and human-reviewed AI evaluations as release gates for
  affected profiles and workflows.

The test suite must fail when a mandatory test, coverage threshold or release
quality gate fails.

## 10. Security checks

CI runs `pnpm audit --audit-level=high`, which fails on high or critical
advisories, and gitleaks over the history of each checked-out commit. A secret
that fails the `secrets` job must be treated as leaked: replace the credential
first. History is not rewritten, so after rotation add the finding's fingerprint
to `.gitleaksignore` with a comment that names the rotation.
