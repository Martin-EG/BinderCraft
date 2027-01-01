# 0049: Duplicate a page face

- Status: accepted
- Date: 2027-01-01

## Context

BIN-07 calls for copying a face or composition to another face with a warning
before replacement. ADR 0039 handles whole leaves, and ADR 0042 handles moving
selected cards.

## Decisions

- From the source face, choose a destination in the same binder and copy cards,
  artwork, or both. Copying replaces the selected content on the destination, with
  a warning if that content already exists. Pocket positions stay the same.
- Face and leaf copies share placement and artwork cloning. Artwork copies have
  their own designs and image assets.
- Artwork is prepared on an inactive identity for the destination face. The editor
  replaces the face in one history entry once its artwork is ready. Undo and redo
  switch the whole face, including its artwork, without re-uploading any assets.
- The server checks the confirmed destination artwork versions both when preparing
  and when activating a copy. A concurrent edit requires a fresh confirmation.
- A prepared copy that cannot be saved or is dropped from history is discarded.
  A copy already activated by a save stays available for undo and redo.
- Only current faces and their artwork appear when reading or sharing a binder.
  Older artwork versions stay stored for undo and count toward account limits.
