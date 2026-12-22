# 0008: Archived binders

- Status: accepted
- Date: 2026-12-22

## Context

Collectors need to put finished or old binders away without deleting them.

## Decisions

- The archive date is stored with the binder but is not part of its document. Archiving
  does not change the revision, so it never conflicts with edits in another tab.
- Owners can write only the archive date directly. All other changes still go through
  `save_binder`.
- Archived binders can still be opened, renamed, duplicated and deleted. A duplicate
  is not archived.
- Archived identities load separately. If that fails, the library shows every binder
  with a notice instead of blocking access.
- Archiving needs no confirmation because it can be undone with Restore.

## Known gaps

- An open binder does not show whether it is archived.
