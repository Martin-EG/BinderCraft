# 0042: Move several cards

- Status: accepted
- Date: 2026-12-29

## Context

BIN-07 asks to move selected cards between pages without silent overwrites. Cards could
only move one at a time.

## Decisions

- "Select more" turns the selected card into a group. Choosing cards on the same page
  adds or removes them, and "Select page" takes every card of the page.
- Choosing any pocket on another page, or an empty pocket on the same page, moves the
  group. The first card goes to that pocket and the others keep their arrangement.
- An arrangement that would leave the page slides back until it fits. The first card can
  then land in another pocket than the chosen one.
- Cards in the way swap into the pockets that the group leaves free, after a warning that
  counts them. No card leaves the binder.
- The move is one command, `movePlacements`, so it saves whole and is undone in one step.
  Moving one card uses the same logic.
- The group works in the flat and the 3D view, because both report a chosen pocket to the
  same store.

## Known gaps

- A group belongs to one page. Cards of several pages move page by page.
- A group cannot be dragged, removed or placed on an occupied pocket of its own page.
- When the arrangement has no room to move on its own page, the selection stays as it is.
- A card that lands on a pocket with artwork covers it there, like a single card does.
