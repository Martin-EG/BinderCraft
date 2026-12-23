# 0010: Text and background color layers

- Status: accepted
- Date: 2026-12-22

## Context

Designs could combine images only. Collectors also need titles and plain backgrounds.
This extends the layer list from ADR 0009.

## Decisions

- Text and colors are layers of the same list. They share order, visibility, lock,
  opacity and the limit of eight. All kinds store the same placement values, but a
  background color ignores them because it always covers the whole artboard.
- A new background color starts at the bottom so that it does not hide other layers.
- Text stays editable and is drawn at print resolution. It is never stored as an
  image. The size of a letter depends on the shorter artboard side, not on the length
  of the text.
- `layoutText` measures lines once in font units. The editor draws them as SVG and
  prints draw them on a canvas with the same positions. A browser test compares both.
- Text uses only fonts that are part of the application, so a design looks the same
  on every device. A saved font key must never point to another font family.
- Saving and printing wait for fonts. If a font cannot be loaded they fail instead of
  using a different one.
- `save_face_design` accepts only known fonts, known alignments and `#rrggbb` colors.
- The resolution note measures images only. Text and colors have no fixed resolution.

## Known gaps

- More fonts followed in ADR 0013. Characters they do not include, such as Japanese,
  use a font of the device and can look different elsewhere.
- Text does not wrap by itself. Line breaks are typed.
- Text has no outline, shadow or spacing settings.
