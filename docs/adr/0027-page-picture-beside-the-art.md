# 0027: Page picture beside the art

- Status: accepted
- Date: 2026-12-23
- Changes: 0025

## Context

The page picture was only available when the card was inside the rectangle of the
art. A card beside it, such as pocket 9 next to art in pockets 7 and 8, had no
page picture and no explanation.

## Decisions

- The page picture grows to include the chosen card, so it is available for every
  card with an image.
- The result then shows more than the art. "Add the finished picture" in the
  prompt dialog places it so that the art and the card keep their exact places.
  "Add an image" still covers the art, because the source of that image is unknown.
- Pockets with a card stay protected, so the card part is never printed.
- The place comes from the pockets and card chosen in the dialog. A result with
  another shape covers the page picture and is centered.

## Known gaps

- After a reload, the user must choose the same pockets and card again before
  adding the result.
- A card far from the art makes a larger picture, so fewer pixels of the result
  reach the art.
