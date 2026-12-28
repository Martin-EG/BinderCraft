# 0039: Duplicate leaves

- Status: accepted
- Date: 2026-12-28

## Context

BIN-07 asks to duplicate a page or composition without silent overwrites. Repeating a
page meant placing every card and rebuilding its artwork.

## Decisions

- "Duplicate" copies a whole leaf and inserts the copy right after it. Front and back
  belong to one physical sheet, and a new leaf never overwrites other pages.
- Cards appear at once and are undone in one step. The copy has its own identities.
- Artwork follows after the binder is saved, because the database accepts designs only
  for saved pages. Images are copied, so both leaves can change independently.
- Copies of one binder run one after the other. Duplicating a fresh copy therefore
  includes its artwork.
- A failed save keeps the copy of the artwork waiting for a retry. Leaving the binder
  does not stop it, but closing the browser tab does, so the browser warns first.
- If the artwork cannot be copied, a notice suggests removing the new leaf and trying
  again.

## Known gaps

- A single side cannot be duplicated, and several cards cannot be moved together.
- Undoing keeps the copied designs stored, like the designs of any removed leaf, so that
  redo can bring them back. They count toward the limits of the account.
