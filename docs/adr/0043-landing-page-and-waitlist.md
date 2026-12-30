# 0043: Landing page and beta waitlist

- Status: accepted
- Date: 2026-12-30

## Context

A short video campaign sends people, mostly on phones, to the site. Visitors without a
session only saw the sign-in form, and accounts need an invitation code.

## Decisions

- The landing page is at `/beta`. A visitor who opens `/` is redirected there and keeps the
  query. `/` stays the library of a signed-in person, so no link inside the app changes.
- A redirect is used instead of a rewrite, because the header reads the address to decide
  whether to offer "Sign out".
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
  each minute for each action. Addresses of visitors are not stored.

## Known gaps

- Emails are not confirmed, and there is no email to people who join.
- One program can use the requests of a minute and block others. The host has to limit each
  address, as `docs/HOSTING.md` explains.
- Someone who calls the database directly can skip the hidden field.
- The page is not indexed by search engines, like the rest of the site.
- A shared link has a title and a description, but no picture.
