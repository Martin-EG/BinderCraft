# 0012: Guides and layer handles

- Status: accepted
- Date: 2026-12-22

## Context

ADR 0011 added dragging. Exact placement, size and rotation still needed the sliders.

## Decisions

- A dragged layer snaps within 6 px of the center and edges of the artboard and of
  every insert. Each direction snaps on its own, and the closest line wins.
- Rotated layers snap with the edges of the box around the rotated layer.
- Guides are visible only while a drag is snapped.
- The selected image or text has a frame with four corner handles and one rotation
  handle. Locked or hidden layers and background colors have none.
- Corner handles keep the proportions and the opposite corner. They use the same size
  and position limits as the sliders.
- The rotation handle snaps to steps of 45 degrees within 4 degrees.
- Holding Alt turns off snapping for moving and rotating.
- Handles that would be outside the page stay at its edge.
- One use of a handle is one undo step.
- Half of each gap belongs to the nearest pocket, so a layer over a gap can be grabbed.
- Handles are hidden from assistive technology. The sliders remain the keyboard and
  single-tap alternative.

## Known gaps

- Layers do not snap to each other, and resizing does not snap.
- Without gap compensation the artboard is not continuous on the page. The frame then
  follows the insert nearest to each corner and is only approximate over gaps.
- On touch screens a drag that starts exactly in a gap scrolls the page.
