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

## Known gaps

- The first three steps are done. `artwork` still loads the binder of the studio
  screen, and ESLint does not check the direction between features.
- `artworkStorage` keeps its name in `images`, although it also stores card photos.
  The name matches the storage bucket.
- `binder` also has mutual dependencies with `viewer` and `share`.
