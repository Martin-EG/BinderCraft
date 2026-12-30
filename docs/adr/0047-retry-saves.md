# 0047: Retry failed saves

- Status: accepted
- Date: 2026-12-30

## Context

BIN-05 requires safe retries. A failed save of a binder stayed unsaved until the person
pressed "Try again" or made another change.

## Decisions

- A failed save is retried after 2, 4, 8, 16 and 32 seconds, and then no more. While the
  browser is offline none of them is spent. When the connection returns, the binder is
  saved at once and the series starts again. Conflicts are never retried.
- Every save keeps the revision it was based on, so the database still rejects it after
  a change from somewhere else.
- A save can reach the database while its answer is lost. The tab remembers what it sent
  without an answer. When a later save is rejected, it sends those documents again: the
  database returns the new revision only for the document that it stored.
- A save that starts while the browser is offline is not remembered, so editing offline
  does not add requests after a conflict.
- The binder counts as unsaved until the database confirms it.

## Limits

- Pending changes live in the open tab. The browser asks before the tab closes, but
  closing it anyway, or leaving the binder while offline, discards them.
- Artwork designs are still saved by hand.
