# 0004: Saved artwork designs

- Status: accepted
- Date: 2026-12-22

## Context

A design could be exported but not reopened or seen inside its binder.

## Decisions

- A page face can have several designs. Each has one image, its framing, the gap
  mode and the selected pockets. The first version allowed one design per face.
- A pocket belongs to at most one design. The editor locks pockets used by other
  artwork, and `save_face_design` rejects overlaps while holding a binder lock.
- The original image and a preview of at most 1600 px are stored in the private
  `artwork` bucket under `{user}/{asset}/`. Files are never overwritten; replacing
  an image creates a new asset. Previews are shown through one-hour signed links.
- `save_face_design` checks owner, revision, pocket range, value ranges and that
  both files exist. A repeated identical save returns the stored revision.
- Saving is explicit. After an uncertain failure the uploaded image is kept and
  reused, because the server may already have saved it.
- Cards cover artwork. The workspace and the editor share the same crop plan, so
  the binder shows what will be printed.
- A design has no foreign key to its face, so undoing a leaf removal restores it.
  Deleting the binder deletes the design.
- Duplicating a binder copies its images, so each binder is independent. If the
  copy fails, the new binder is removed.

## Known gaps

- Each design is exported on its own. A page with several designs needs one
  download for each.
- Images can remain in storage after a failed cleanup or an account deletion. They
  stay private. A scheduled cleanup job is needed before launch.
- There is no storage quota for each account.
- The browser back button does not warn about unsaved design changes.
- Originals keep their embedded metadata, such as location. Remove it before any
  sharing feature exposes originals.
- There are no layers, text, rotation, masks or design history.
