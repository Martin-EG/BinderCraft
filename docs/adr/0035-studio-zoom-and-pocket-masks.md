# 0035: Studio zoom, pocket masks and search by number

- Status: accepted
- Date: 2026-12-28

## Context

Three required features had gaps. The studio had no zoom (ART-06), a layer could not be
limited to some pockets (ART-03), and a card number alone found nothing (CAT-01).

## Decisions

### Zoom

- The page grows from 100% to 400% inside an area that keeps its size, so the controls
  do not move away. "Fit artwork" shows the chosen pockets, and "Whole page" returns.
- The page itself becomes larger instead of being scaled with a transform. Dragging,
  handles and guides measure the page on the screen, so they need no zoom value.
- The visible center stays in place when the zoom changes.
- Buttons move the enlarged page. On a phone, a finger on the artwork moves a layer, so
  it cannot scroll. The buttons also work with a keyboard and a single tap.
- The zoom is not saved with the design and is not an undo step.

### Pocket masks

- Every kind of layer can be limited to some pockets of its artwork. It keeps its size
  and position, so an image still continues across the pockets that show it.
- The layer stores the list of pockets. No list means all pockets, also those that are
  added to the artwork later. At least one pocket stays chosen.
- The page, the saved preview and prints use the same check for each pocket.
- A layer cannot be dragged from a pocket that hides it.
- The database checks that the list is valid. Without that migration the app still
  works, because the older function stores the list without checking it.

### Search by number

- A number without a name or set is searched in the whole catalog. "4/102" also compares
  the size of the set.
- Sets print the same number as 4, 04 or 004, and TCGdex compares it as text. The search
  asks for all three. TCGdex finds a plain number only in such a list, not alone.

## Known gaps

- Pinching does not zoom the page.
- Dragging a layer to the edge does not scroll the enlarged page.
- The resolution note includes the parts of an image in pockets that hide it.
