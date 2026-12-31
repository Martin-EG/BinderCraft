# 0045: Landing page and beta waitlist

- Status: accepted
- Date: 2026-12-30

## Context

A short video campaign sends people, mostly on phones, to the site. Visitors without a
session only saw the sign-in form, and accounts need an invitation code.

## Decisions

- The landing page is at `/`, so the campaign can use the plain domain. The library of a
  signed-in person moved from `/` to `/binders`, beside the pages that already were there.
- A signed-in person who opens `/` is redirected to `/binders`, so old bookmarks work. The
  links of shared binders and account emails did not change.
- `/beta` redirects to `/`, because it was the first address of the page.
- The binder is drawn with SVG and the page turns with CSS, so it needs no 3D bundle. With
  reduced motion the page is already turned. The cards and the landscape are original.
- The form asks only for the email. The text above the button says what people agree to, and
  the entry keeps the version of that text. Change `CONSENT_VERSION` when the text changes.
- Emails are in the `waitlist` schema, which the public API does not expose. Two functions
  add and remove an email, and only visitors can call them.
- Both functions return nothing, so the answer never reveals who is on the list. A repeated
  email keeps its first entry.
- Anyone can remove an email without proving that it is theirs. Asking for proof needs an
  email, and the worst result is that a person has to join again.
- Against spam, a hidden field catches simple programs and the database accepts 300 requests
  each minute for each action. Addresses of visitors are not stored in the database.
- The route only accepts JSON, so other sites cannot send emails from the browser of their
  visitors.
- The database stops at 50,000 entries, because it is shared with the binders. People can
  still leave a full list.
- Emails that a spreadsheet would run as a formula, or that a mail program would split, are
  refused. Such addresses are valid but very rare.

## Known gaps

- Emails are not confirmed, and there is no email to people who join.
- Programs with several addresses can still use the requests of a minute and block others.
  The application limits each address, see `docs/adr/0048-address-limits.md`.
- Someone who calls the database directly can skip the hidden field and fill the list. New
  people then read that the list is busy until the operator deletes the false entries.
- Requests that the database refuses undo their own count, so the limit of 300 does not stop
  them. This includes every request to join a full list.
- The page is not indexed by search engines, like the rest of the site.
- A shared link has a title and a description, but no picture.
