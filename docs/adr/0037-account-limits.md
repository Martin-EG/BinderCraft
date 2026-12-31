# 0037: Account and request limits

- Status: accepted
- Date: 2026-12-28

## Context

One account could store any number of images and records, and one shared link could be
opened without end. Everyone shares the same Supabase project, so one person could use up
its storage or slow it down for others.

## Decisions

- The database enforces the limits. The browser talks to it directly, so a check in the
  application could be skipped.
- Default limits for each account:

  | What                                  | Limit  |
  | ------------------------------------- | ------ |
  | Images                                | 250 MB |
  | Binders                               | 50     |
  | Cards                                 | 5,000  |
  | Designs                               | 2,000  |
  | Database writes per minute            | 600    |
  | Views of one shared binder per minute | 120    |

- The numbers are starting points. They are stored in `limits.allowances`, so they change
  without a release, for everyone or for one account. `docs/HOSTING.md` shows how.
- Reaching a limit never deletes anything. Existing binders, cards and designs stay
  readable, and records can still be changed.
- Supabase returns at most 1,000 rows for each request, without an error. Cards are read
  in pages until the list matches its total, so a full account sees all of them.
- Every file counts as at least 10 KB, so many tiny files reach the limit too.
- A design also has a size limit: 2 KB for its pockets and 32 KB for its layers. Without
  it, fields that the database does not know could hold any amount of text.
- One save writes several times, so 600 writes are about 200 saves of a binder. Normal
  use stays far below that.
- The database counts views for each link, not for each visitor. It stores no address of
  a visitor, and calling it directly does not avoid the limit. The application also limits
  each address, see `docs/adr/0048-address-limits.md`.
- The account page shows the used space. Save errors say when a limit is the reason.
- Signing in, signing up and password emails are limited by Supabase.

## Known gaps

- The space is checked before a file is stored, without counting that file. An account can
  exceed the limit by the files that it uploads at the same moment, each up to 30 MB.
- The size limit is for each design, so 2,000 designs can still use about 68 MB of the
  database. The used space on the account page does not include it.
- Saving a design stores a new preview, so a full account must free some space before it
  can save a design again.
- Someone with a link can use up its views for a minute and block other visitors. This
  takes several addresses or direct calls to the database.
- Reading the own account and unknown links are not limited.
- Designs are read in one request for each binder. A binder with more than 1,000 designs
  would miss some of them.
- Catalog searches go from the browser to TCGdex, which has its own limits.
