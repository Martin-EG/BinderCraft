# 0026: Continue the page picture

- Status: accepted, changed by 0031
- Date: 2026-12-23
- Changes: 0025

## Context

The user tried the page picture with a real image tool and an illustration rare
card. One result painted the scene of the card again at a larger size, with a
second character. The other kept the card in place, but repeated its objects and
did not continue its lines. The gray card frame separated the illustration from
the white area, and the prompt spoke of a card, pockets and a map, so the tool
treated the card as a finished object on a page.

## Decisions

- The page picture leaves out the outer 4.2% of the card width on every side,
  which covers the frame of a full art card. The illustration keeps its exact
  place and scale. The real card covers the painted strip around it.
- A page picture has its own prompt. It asks to outpaint an unfinished painting
  and does not mention cards, pockets or a binder.
- It names only the sides with space, how much of the picture is new, and asks
  for the same scale without repeating objects or the character.
- It has no map or layout data. The picture already shows the place, and tools
  can draw what they read there.
- A card without a page picture keeps the prompt of ADR 0024.
- The dialog advises creating several results, because tools vary.

## Known gaps

- The new prompt and picture have not been evaluated with real image tools.
- On a card whose art sits in a window, the text box and the inner frame remain.
- Text on a full art card still hides a part of its illustration.
