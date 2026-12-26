# 0032: Arrange cards on a phone

- Status: accepted
- Date: 2026-12-25

## Context

A phone showed both pages of a spread, their tools, the navigation and the card list in
one column. Each card needed a long scroll down to the list and another one back to its
pocket. The page buttons were below the binder on every screen.

## Decisions

- A pocket can be chosen before its card. After a card is placed, the next empty pocket
  is chosen, so filling a page takes one tap for each card. Choosing the card first still
  works beside the binder, and in the sheet when the page has no pocket to fill.
- A placed card has a Replace action. It returns to the page of that card, asks for one
  card, places it in the same pocket as a single undo step, and closes the list.
- The chosen pocket is calculated from the last one used and the visible pages. Undo and
  page turns need no other rule to stay correct.
- A pocket with artwork is never chosen automatically, because the card would cover it.
- A full page offers to continue on the next one. It does not turn by itself, so a card
  never lands on a face that the user has not seen.
- Below 68rem, the card list is a sheet over the page. It is not modal, because the
  pockets behind it stay in use, and it keeps its search while it is closed.
- Below 48rem, the flat view shows one face at a time. The store keeps the spread and its
  visible side, so 2D and 3D still share one position. The 3D view keeps showing spreads.
- A swipe turns the page. The browser keeps vertical scrolling and zoom, and the bar at
  the bottom has buttons for people who cannot swipe.
- Wide screens have the page buttons at both sides of the binder. They stay in view while
  the page scrolls, and they have their own space, so they never cover a pocket.
