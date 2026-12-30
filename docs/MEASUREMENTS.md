# Physical measurements

How to measure a real binder and record the result as a new template or print profile
version. The release gate is in [PRD §9.2](PRD.md#92-production-rules) and
[ADR 0002](adr/0002-test-print-export.md).

## Rules

- Never edit a published version. Add a new version with the measured values.
- Existing binders keep the version they were created with. New binders use the newest.
- A layout, printer setting or paper size that was not tested stays unverified.
- Record the binder brand and model, the date and the tool in `measurementSource`.

## Measure the binder

Use a caliper or a ruler with half millimeters. Lay the front of an empty page flat, with
the rings or spine on the left. Measure in millimeters.

| Value             | How to measure                                                                    |
| ----------------- | --------------------------------------------------------------------------------- |
| Page size         | Width and height of the whole page. Used only to check the other values           |
| `aperture`        | Inside width and height of one pocket, between the seams                          |
| `pitch.x`         | Left inside edge of the first pocket to the same edge of the last, ÷ (columns − 1) |
| `pitch.y`         | Top inside edge of the first pocket to the same edge of the last, ÷ (rows − 1)     |
| `margin`          | Page edge to the inside edge of the nearest pocket, on all four sides             |
| `leaf.pitch`      | Thickness of five filled pages resting on each other, ÷ 5                         |
| `leaf.protector`  | Outside width, height and thickness of one toploader                              |
| `maxLeaves`       | Filled pages that fit while the binder still closes flat                          |

`margin.left + (columns − 1) × pitch.x + aperture.width + margin.right` must match the page
width within 1 mm, and the same applies to the height. If it does not, measure again.

`leaf.maxBend` only affects the 3D view and is not measured.

## Check the print

Print at actual size (100%) with fit to page turned off, on A4 and on US Letter.

1. The calibration line measures 100 mm.
2. Before cutting, the distance between crop marks matches the trim size in both
   directions, because a printer can scale width and height differently.
3. After cutting, each insert is within 0.5 mm of the trim size in width and height.
4. Each insert enters its pocket without force or bending. For toploaders, it goes inside
   the protector.
5. Inserts printed with the measured pitch continue across the pockets.

A failure in step 1 or 2 is a printer setting. A failure only in step 3 is the cut. Neither
is a reason to change the profile. Change the trim size only when step 4 fails.

## Record the result

1. Add the template version after the earlier ones in `binderTemplates`.
2. Add the same key and version to `binder_template_versions` in a new migration. Apply it
   before the app is deployed, or new binders cannot be saved.
3. Add a print profile version when its status or trim size changes.
4. Update the notices that call the measurements estimates, only for what was tested.
