# 0034: Hidden data in uploaded images

- Status: accepted
- Date: 2026-12-28

## Context

Photos carry hidden data such as the place, the time and the phone. Originals were
stored as they were chosen, so that data was stored too. ADR 0004 and 0007 listed this
as a gap to close before other people join.

## Decisions

- `artworkStorage.upload` cleans every original in the browser, before it is sent. All
  features upload originals through it, so none can skip this step.
- The file is copied without re-encoding. The picture keeps its exact pixels, which
  matters for printing.
- Only listed parts are kept: the picture, its colors and its resolution. Unknown parts
  are removed, so new kinds of hidden data are removed too.
- The orientation is kept, because the picture and its crop depend on it. It is written
  into a new block that holds nothing else.
- Everything after the end of the picture is removed. Phones add previews and short
  videos there, with their own location.
- Damaged files that a browser can open are still accepted. Content that is not JPEG,
  PNG or WebP is never uploaded.
- The file name is not sent.

## Known gaps

- Originals stored before this change keep their hidden data, also when their binder is
  duplicated. Only the owner can read them. Saving a new crop of a card photo replaces
  its original with a clean one.
- The server repeats this step since `0044-server-image-checks.md`. Files that someone
  stored directly before that change can still have hidden data.
- Extra brightness data for HDR screens is removed. Animated PNG files keep one picture.
- Text or places that are visible in the picture are not removed.
