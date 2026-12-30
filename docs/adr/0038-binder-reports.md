# 0038: Reports and takedown of shared binders

- Status: accepted
- Date: 2026-12-28

## Context

PRD section 10 requires abuse reporting and a path for rights-related takedown before
public sharing launches. Visitors of a shared binder have no account, and the operator
works with the Supabase dashboard because there is no administration screen.

## Decisions

- Every shared binder has a "Report binder" action. A report needs a reason and accepts
  up to 1,000 characters of details. Rights reports ask how to reach the reporter.
- A server route sends the report as a visitor, like the shared binder itself. The token
  stays in the request body.
- Reports are stored in the `moderation` schema, which the public API does not expose.
  The owner of the binder never sees them.
- A report keeps the token of the link, because only a hash is stored elsewhere and the
  operator must be able to open the binder. The token is removed with the decision.
- The operator blocks a link, allows it again or dismisses its reports with SQL
  functions. `docs/HOSTING.md` shows how. Nothing is blocked automatically, so false
  reports cannot take a binder down.
- A blocked link stops working at once. The owner cannot turn it on or replace it, and
  the share dialog says why. The binder itself stays in the account.
- A binder keeps at most 20 open reports. Later ones are accepted but not stored.

## Known gaps

- Nobody is notified about a new report. The operator has to look for them.
- An owner can duplicate a blocked binder and share the copy. Repeated abuse needs the
  account to be removed in Supabase.
- If the owner replaces the link before the review, the reported link no longer opens.
- Deleting the binder also deletes its reports.
- Previews that a visitor already opened can stay in that browser for up to ten minutes.
- Someone could fill the 20 reports of a binder and hide a later one until the review.
