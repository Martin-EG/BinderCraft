# 0014: Image masks

- Status: accepted
- Date: 2026-12-22

## Context

Images in a design were always rectangles with their original proportions. ART-03 and
ART-10 ask for masks.

## Decisions

- An image layer can have one shape: rounded corners, square, circle, hexagon, diamond,
  star or heart. The original file does not change, so a shape can always be removed.
- Shapes other than rounded corners are as wide as they are high, so they are never
  distorted. Their size is the shorter side of the image.
- The layer size, position and rotation belong to the shape. Zoom and position of the
  image inside the shape are separate settings.
- `getMaskPoints` describes each shape as a list of points. The editor uses it as a
  clip path and prints use it on a canvas. A browser test compares both.
- The frame, handles, guides and position limits use the visible box of the shape.
- The resolution note includes the zoom inside the shape.
- The four settings are stored with each image layer. Images saved earlier open without
  a mask. The database accepts either all four settings or none.

## Known gaps

- Text and background colors have no shape, and there are no freeform masks. ADR 0035
  describes pocket masks.
- The image inside a shape is moved with sliders, not by dragging.
- A pointer in an empty corner of the box still grabs the layer.
- "Fill the area" keeps the shape, so it may not cover the whole artboard.
