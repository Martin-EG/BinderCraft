# 0033: Binder covers

- Status: accepted
- Date: 2026-12-26

## Context

A cover was one color, chosen when the binder was created. The library drew empty pockets
instead of the cover, so a full binder looked empty and two binders looked the same.

## Decisions

- A binder stores its cover color, a featured card and whether its name is shown. The
  cover is part of the binder document, so it is saved, undone and shared with it.
- Only a card placed in the binder can be featured. The database checks this on every
  save, so a share link never shows a card that is not in the binder.
- When the featured card leaves the binder, the cover stops showing it. The open editor
  keeps the choice until the page closes, so undoing the removal brings it back.
- A save without the cover fields keeps the stored cover. Tabs that were open before this
  change cannot clear it.
- 2D and 3D take the position of the card and the lines of the title from the same
  functions, and measure in millimeters. The library shows the proportions of each layout.
- The size of the title is estimated from its characters instead of measured. Both views
  then break the lines at the same place, before the font has loaded.
- Colors are a fixed list of tokens, each with a text color that meets the contrast rule.
- Saving an unchanged cover adds no undo step.
