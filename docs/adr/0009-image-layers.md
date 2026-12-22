# 0009: Image layers

- Status: accepted
- Date: 2026-12-22

## Context

A design had one image. Collectors need to combine several images with their own
order, size, position, rotation and opacity. This is the first part of the layered
studio. Text and background fills will use the same layer list.

## Decisions

- A design stores an ordered list of up to eight layers, from bottom to top. The
  position is the layer center as a percentage of the artboard. A size of 100%
  covers the whole artboard. Settings therefore do not depend on print resolution.
- Printing and the editor preview share one placement function, `getLayerRect`.
- Saving also stores one flattened preview of at most 1600 px. The binder, the 3D
  viewer and thumbnails show it as a single image and do not know about layers.
- Prints always use the original images, never the flattened preview.
- Designs saved before layers have no list. They open as one layer in the same
  position and change to layers when they are saved again.
- `save_face_design` checks every layer, its original image and the preview. The
  previous version of the function rejects layered designs instead of losing layers.
- Layers that share an image store it once. Images are deleted when no layer of the
  design uses them.
- All images of a design are limited to 100 megapixels together to protect memory on
  phones.
- A locked layer cannot be changed or deleted. It can still be hidden, duplicated
  and moved in the order.

## Known gaps

- Layers are placed with sliders. They cannot be dragged on the page yet.
- There is no undo, mask, blend mode or alignment help. Text and colors are described
  in ADR 0010.
- The print resolution note includes visible layers that are outside the artboard.
- Very wide images placed near an edge before layers existed can be outside the
  range that can be saved. They must be moved before saving.
