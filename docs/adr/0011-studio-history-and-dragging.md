# 0011: Studio history and dragging

- Status: accepted
- Date: 2026-12-22

## Context

Layers were placed with sliders only, and a wrong change could not be taken back.
This extends the studio from ADR 0009 and ADR 0010.

## Decisions

- Layers, chosen pockets and the gap setting form one state with one history of up to
  100 steps. Selecting a layer is not a step.
- The binder editor and the studio share `shared/history`, including the shortcuts
  Cmd/Ctrl+Z and Cmd/Ctrl+Shift+Z. Text fields keep the undo of the browser.
- A drag is one step. Changes of the same setting with pauses below one second are
  also one step, so a slider movement or typed word is undone at once.
- Removed images stay decoded while a step needs them. The current design and its
  earlier steps share the limit of 100 megapixels. The oldest steps are dropped first.
- Saving deletes stored images that the design no longer uses. If undo brings one
  back, the next save uploads it again.
- A drag moves the top visible, unlocked image or text under the pointer. Locked
  layers let the pointer through. Background colors cannot be moved.
- A movement below 5 px is a click and still includes or excludes the pocket.
- Artwork pockets do not scroll the page on touch screens while a layer can be moved.
  The page still scrolls from every other place.
- Sliders remain as the keyboard and single-tap alternative to dragging.

## Known gaps

- History exists only while the editor is open.
- Layers cannot be resized or rotated on the page, and there are no alignment guides.
- If artwork covers all pockets on a phone, scrolling must start outside the pockets.
  Locking all layers also makes the pockets scroll again.
