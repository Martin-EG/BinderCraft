# 0020: Card insertion animation

- Status: accepted
- Date: 2026-12-22

## Context

Cards appeared in 3D pockets at once, so it was hard to see what had changed.

## Decisions

- A card that is placed, moved, swapped or restored slides down into its pocket
  in 0.6 seconds. All pockets open at the top, like the drawn protectors.
- The card starts in front of the page and comes down to it, so it never cuts
  through the card in the pocket above.
- In toploader binders the protector slides with its card when the pocket was
  empty. A protector that is already there, or that holds artwork, stays still.
- Only changes move. Opening the 3D view, turning a page or loading artwork does
  not start the animation.
- The animation is only visual. The binder changes first, and undo, saving and
  selection do not wait for it.
- With reduced motion, cards appear in place.

## Known gaps

- Removed cards disappear without an animation.
- Side-opening pockets are not supported by any layout yet.
- Artwork does not slide in, because it is edited on another page.
