# 0016: Card details and dragging in 3D

- Status: accepted
- Date: 2026-12-22

## Context

The 3D view could select, move and remove a card with taps, but could not show
its details or drag it. Dragging a page already turns it.

## Decisions

- Card details open from the selection bar, so the flat and 3D views share them
  and a keyboard can reach them. They show the picture, game, set, number and
  place in the binder. Unknown values are left out.
- Only the selected card can be dragged. A drag that starts anywhere else still
  turns the page, or moves the view while zoomed in, so neither happens by
  accident. The hint below the scene explains this while a card is selected.
- A copy of the card follows the pointer above the scene, and the pocket below
  it is highlighted. The copy is an HTML element moved with custom properties,
  so the scene is not rendered again for each movement.
- A valid release uses the same command as select-then-place. An occupied
  pocket asks before swapping.
- Releasing outside every pocket or over the original pocket, pressing Escape,
  or touching with a second finger cancels the move and keeps the selection.

## Known gaps

- A drag cannot turn pages. To reach another spread, select the card, use the
  navigation buttons, then choose the pocket.
- Visitors of a shared binder cannot open card details.
- Toploader models and card insertion animation are still missing.
