# 0007: Card photos

- Status: accepted
- Date: 2026-12-22

## Context

Collectors own cards that the catalog does not have or shows without an image. They
need their own photos, and must be able to correct and delete them.

## Decisions

- A photo uses the private `artwork` bucket. Each crop is a new asset with the
  original file and a cropped JPEG without photo metadata.
- The crop is a zoom and a position inside a 63 × 88 mm frame, the same framing that
  artwork uses. It is stored with the card, so the original can be cropped again.
- A photo replaces the catalog image of the same card.
- Owners can change details and photos. The catalog identity cannot change.
- The old asset is deleted only after the card is saved.
- The database refuses to delete a card that any binder uses. Undo can bring back a
  card deleted in the same visit, without its photo.
- Temporary image links are reused until they are close to expiring, so photos do not
  reload when the card list changes.

## Known gaps

- A photo cannot be rotated and its perspective cannot be corrected.
- Originals stored before ADR 0034 keep their metadata, which can include a location.
  Only the owner can read them. Any future sharing must use the cropped copy.
- If two tabs edit the same card, the last save wins.
- Failed saves can leave unused private files.
