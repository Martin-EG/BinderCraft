# 0043: Access audit and shared previews

- Status: accepted
- Date: 2026-12-29

## Context

PRD sections 10 and 15.1 require that only the owner reaches private content and that
turning off a link also stops its pictures. An audit compared every table, function and
bucket with that rule.

One rule failed. Supabase lets anyone who may read a file sign a link to it and choose
its lifetime. A visitor could sign a preview for years, and that link kept working after
the share was turned off, replaced or blocked.

## Decisions

- `accessRules.test.ts` tries every table and function as the owner, another account and
  a visitor. A new table or function fails the test until it has a rule there.
- Visitors can only download previews. The storage policy refuses to sign, list or copy
  them, so each request checks the link again.
- `/api/shared-preview/<binder>/<asset>` passes the pictures on. The token travels in a
  cookie that scripts cannot read and that is only sent for the pictures of that binder,
  so it stays out of addresses and logs. It lasts until the browser closes, because a
  page in the background does not renew it. This extends no access: the link is checked
  for each picture.
- The route asks a second time when the storage fails, because a page does not ask again
  for a picture that failed.
- The route only passes on JPEG, PNG and WebP files, because an owner can store a file
  under any type.
- The addresses of pictures no longer contain the account identifier of the owner.
- The identifier stays part of the storage path. A visitor with a valid token can still
  read it in the cookie with the browser tools, or by calling the database. It is
  random, opens nothing and names nobody. It only shows that two links have the same
  owner. Hiding it needs a copy of every picture for each share, which is not worth the
  storage.

## Known gaps

- Links that a visitor signed before this change work until the lifetime they chose.
  Only changing the signing key of the Supabase project ends them.
- Pictures of shared binders use the traffic of the host instead of Supabase alone.
- A browser keeps pictures it already opened for up to ten minutes.
