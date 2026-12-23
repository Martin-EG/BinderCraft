# 0015: Read-only share links

- Status: accepted
- Date: 2026-12-22

## Context

PRD section 10 asks for private-by-default binders that an owner can show through an
unguessable, read-only link in 2D and 3D, without exposing originals or other binders.

## Decisions

- A binder has at most one link. `binder_shares` stores a SHA-256 hash of the token, so
  the link is readable only once, when it is created. Losing it means replacing it.
- Turning a link off is a pause: the same link works again when turned on. Replacing a
  link stops the old one for good. Deleting the binder deletes its link.
- The address is `/share#token`. Browsers never send the part after `#`, so the token
  stays out of access logs, and the page sends it in a request body.
- `get_shared_binder` returns one binder, the cards placed in it and its designs. It
  leaves out layers, unplaced cards and designs of removed leaves.
- Visitors have no table access. A storage policy lets a request with the
  `x-share-token` header read only the previews that the shared binder uses. A server
  route creates links to them that last ten minutes. The page renews them every eight.
- Previews are re-encoded copies without photo metadata. Originals are never shared.
- The visitor page reuses the binder and 3D views. `CardSourceContext` and
  `ArtworkSourceContext` replace the account as the source of cards and artwork, in a
  separate query cache. A read-only workspace ignores every edit, and nothing on the
  page can save.
- Visitors open the details of a card by choosing its pocket in either view. The
  selection stays in the read-only workspace and nothing more is loaded, because
  the shared cards already include these details.
- The dialog lists what becomes visible, including artwork parts outside the pockets,
  because a preview contains the whole picture.

## Known gaps

- Preview links contain the internal account identifier of the owner.
- Preview links that were already created work until their ten minutes end.
- Archived binders stay shared until the owner turns the link off.
- Abuse reporting and takedown are still required before a public launch.
- Links work for other people only when the app is hosted.
