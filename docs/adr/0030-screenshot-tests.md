# 0030: Screenshot tests

- Status: accepted
- Date: 2026-12-23

## Context

`docs/TESTING.md` requires visual tests, but no test compared how a screen looks. A
change could move a button or break a color in the dark theme and still pass CI.

## Decisions

- Playwright compares the binder, the studio and the shared page with reference images,
  in light and dark, on desktop and mobile. It is already installed, so no other tool
  or service is needed.
- Reference images are created and compared only in the Playwright Docker image, because
  text looks different on each system. CI runs the tests in the same image.
- A test fails when more than 50 pixels change, with a color threshold of 0.05. Changing
  the secondary text color of the light theme by 18 levels fails its six images.
- The tests are separate from the end-to-end tests, which run in any browser.
- Reference images are stored in the repository, so a pull request shows how a screen
  changes. The first twelve take about 1 MB.
- The 4 × 3 layout is removed from the requirements, including the planned
  `premium-12` template, which was never built.

## Known gaps

- Artwork alignment in each layout, the 3D view and the shared components have no
  screenshots yet.
