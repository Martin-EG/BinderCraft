# 0036: Account deletion

- Status: accepted
- Date: 2026-12-28

## Context

People store photos and designs, but could not delete their account. Section 10 of
`docs/PRD.md` requires account deletion with a documented policy.

## Decisions

- "Account" on the binder page opens a page that explains what is deleted. The deletion
  asks for the password, so an unlocked device is not enough to use the button.
- Deletion is immediate and has no waiting period. It removes the account, binders,
  cards, photos, designs, share links and invitation codes. Accounts that were created
  with one of those codes stay.
- The browser removes the files first, through the storage service. Deleting only their
  database rows would leave the files behind, and nobody could remove them after the
  account is gone.
- `delete_account` refuses to run while files remain. A failed attempt keeps the account,
  and trying again continues where it stopped.
- The function only deletes the account that calls it. No secret key is needed.
- A database test fails when a new table refers to an account without being deleted with
  it.
- Binders that older versions saved only in the browser are not part of the account and
  stay there.

## Retention

- The daily backups of `0050-daily-backups.md` keep the data for about 30 days. Logs of
  the Supabase project can also contain it. The privacy notice names these periods.

## Known gaps

- If the connection fails halfway, some images can be gone while the account remains.
- The password is checked by the sign-in service before the deletion, not again by
  `delete_account`. Someone who already controls a session can call it directly.
- Another device can stay open for up to an hour, until its access token expires. It can
  no longer read or save account data, and `store-image` refuses its uploads.
- Files whose binder or card was deleted while offline are removed with the account, but
  not earlier.
