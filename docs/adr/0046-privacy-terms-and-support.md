# 0046: Privacy notice, terms and support

- Status: accepted, legal review pending
- Date: 2026-12-30

## Context

The app stores emails and photos, but had no privacy notice, terms or way to ask for
help. Sections 15.1 and 20 of `docs/PRD.md` require them.

## Decisions

- `/privacy`, `/terms` and `/support` are public, in the language of the page.
- The sign-in, sign-up, password, account and shared binder pages link to them.
- The sign-up form says that creating an account accepts the terms. There is no checkbox
  and the acceptance is not recorded.
- `/privacy` also covers the beta waitlist of ADR 0045 and holds the form to remove an
  email. It replaces the page that only covered the waitlist.
- The support email and the name of the responsible person come from `SUPPORT_EMAIL` and
  `OPERATOR_NAME`. The repository holds neither, and the pages say when the email is
  missing instead of showing an address that nobody reads.
- The texts describe what the code does. A change to what is collected, shared or kept
  must change them in both languages, with their date.

## Known gaps

- No lawyer has reviewed the texts. They state no minimum age, governing law or legal
  basis for each use.
- The periods of the providers in the notice are those of their free plans on
  December 31, 2026, taken from their documentation. Nothing checks that they still apply.
- There is no export of all the data of an account. Requests are answered by hand.
- Terms that change are not announced by email.
