# 0018: Toploader binders and pocket shine

- Status: accepted
- Date: 2026-12-22

## Context

Pockets looked like a flat drawing in 3D, and there was no layout for cards kept
in rigid protectors. A toploader does not fit the pockets of the first layouts.

## Decisions

- `toploader-4` and `toploader-9` are new template versions with larger pockets
  and at most 12 leaves. Existing binders keep their layout.
- Every template has a leaf profile: distance between leaves, how much a page may
  bend, and the protector size if it has one. Spine width, stacks and page turns
  use it instead of one shared constant.
- Toploader leaves do not bend. Filled leaves are stiff, and a rigid plate on a
  curved page would cut through it.
- Each pocket with a card or artwork gets a protector. Empty pockets do not.
- Print size is unchanged. Artwork for a toploader is still a 63.5 × 88.9 mm
  insert that goes inside the protector.
- The sleeve is one additive layer with drawn seams and shine. It adds light and
  reacts to the light source, so no environment map is needed. Its strength is
  low because stronger glare washed out the colors of the cards.
- The flat view and studio show cards at their real size inside larger pockets.
  The flat view also outlines the protector.

## Known gaps

- Toploader, pocket and leaf measurements are estimates and are marked
  unverified, like the other layouts. Measure a real binder and print a test
  page before relying on gaps between pockets.
- Thumbnails show cards filling the pocket.
- Premium layouts and card insertion animation are still missing.
