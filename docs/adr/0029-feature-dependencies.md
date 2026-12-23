# 0029: Direction of feature dependencies

- Status: accepted
- Date: 2026-12-23

## Context

The `binder` and `artwork` features imported each other in about 35 places each
way. No file depended on itself through a cycle. The cause was code that both
features used but one of them owned, such as identifiers, page styles and links.

## Decisions

- Dependencies go one way: `binder`, `artwork`, `cards`, `images`, common code. A
  feature may import those after it, never those before it.
- `binder` keeps using `artwork`, because it shows, copies and deletes designs.
- The change is made in four steps: common code, `images`, `cards`, and then the
  studio screen with an ESLint rule for the direction.
- Independent code goes to `shared/`. Code that needs Next.js, translations or a
  domain package goes to `features/common`, so the design library stays free of
  them. This covers links, history buttons and the frame of an insert.
- `BinderSource` is split into `CardSource` and `ArtworkSource`. Both read the
  account by default, so a shared binder must provide both. A test checks that a
  visitor never reads their own account.
- The studio screen lives in `binder`, because it loads a binder and then opens the
  editor of `artwork`.
- `workspace` owns the state of the open binder: its history, selection and visible
  spread. `binder`, `viewer` and `share` use it, and it imports no other feature.
  Loading and saving stay in `binder`, because they need its repository.
- `viewer` comes after `binder` and before `artwork`.
- The ESLint rule `feature-dependencies` lists what each feature may import. It also
  covers `auth`, `catalog`, `invitations` and `shell`, which already went one way.

## Known gaps

- `artworkStorage` keeps its name in `images`, although it also stores card photos.
  The name matches the storage bucket.
- `binder` and `share` still depend on each other, so the rule does not limit these
  two features.
