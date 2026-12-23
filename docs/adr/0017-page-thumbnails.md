# 0017: Page thumbnails

- Status: accepted
- Date: 2026-12-22

## Context

Previous and Next were the only way through a binder of up to 20 leaves.

## Decisions

- A strip below the navigation shows every spread. Choosing one uses the same
  navigation state as the buttons, so it works in the flat and 3D views and for
  visitors of a shared binder.
- A selected card stays selected while jumping, so it can be moved to a distant
  page by choosing a thumbnail and then a pocket.
- Thumbnails draw the live pages with small card images and artwork previews.
  Stored thumbnail files would need a table, storage and invalidation.
- Images load lazily, including artwork previews on the full pages.
- The strip scrolls itself to keep the current spread centered and never scrolls
  the page. Smooth scrolling is off for reduced motion.
- Each thumbnail is one button named with its spread, card count and whether it
  has artwork. The drawing itself is hidden from screen readers.

## Known gaps

- Cards cannot be dropped on a thumbnail.
- Artwork uses the full preview file because no smaller size is stored.
