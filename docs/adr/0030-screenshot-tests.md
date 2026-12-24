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
- A checkerboard with a different color in each corner covers the 2 × 2, 3 × 2 and
  3 × 3 layouts. It shows a break between pockets, and a mirrored or rotated picture.
- The 3D view is compared at rest, with a page held halfway by a drag, after the turn
  and with toploaders. A held page does not move, so the image is stable.
- Printed inserts are compared as files, with a mask, a rotation, a size, text and a
  reserved card in the same design.
- A test fails when more than 50 pixels change, with a color threshold of 0.05. Changing
  the secondary text color of the light theme by 18 levels fails its six images.
- Every story of the shared components is compared in light and dark. The test reads the
  list from Storybook, so a new story cannot be left out. Components are small, so no
  changed pixel is allowed, with a color threshold of 0.01.
- The tests are separate from the end-to-end tests, which run in any browser.
- Reference images are stored in the repository, so a pull request shows how a screen
  changes. They take less than 3 MB.
- The 4 × 3 layout is removed from the requirements, including the planned
  `premium-12` template, which was never built.
