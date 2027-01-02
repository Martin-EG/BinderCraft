# ADR 0002: Test print export

Date: 2026-12-22. Status: accepted.

## Context

ADR 0001 kept print export unavailable until pockets were measured. The physical
fit test needs printed panels, so a clearly labeled test export is required first.

## Decisions

- An export covers the whole page by default, or only the artwork being edited.
  Inserts from every design share sheets in pocket order. The edited design prints
  as shown, even before it is saved. Other designs print from their saved originals.
- Manifest version 2 lists every artwork with its master file and gap mode, and each
  insert names its artwork.
- Export is presented as a test print. The app, PDF and manifest state that the
  `standard-insert` profile is unverified. This replaces the ADR 0001 restriction.
- Rendering runs in the browser because there is no worker yet. Images never
  leave the device. `packages/print` has no UI dependency and can move to a worker.
- One master is rendered at 300 PPI and cropped without resizing. PDF trim comes
  from millimeters, not raster dimensions.
- Transparent artwork prints on white. Bleed is zero.
- The ZIP adds a numbered pocket map and an assembly preview as 150 PPI PNG files of
  the whole page. Both state that they are references. Cards are never drawn in them,
  so the export does not print official card images.
- Manifest version 3 lists both files, the status of every pocket and that the preview
  is reference only.

## Known gaps

- Designs were not saved in this delivery. See `0004-saved-artwork-designs.md`.
- The assembly preview leaves reserved pockets blank instead of showing their cards.

## Release gate

Measure the calibration line and trim with a ruler. Trim error must not exceed
0.5 mm. Cut the panels, insert them and check continuity. Create new template and
profile versions with measured values before marking them verified.
