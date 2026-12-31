# 0044: Image checks on the server

- Status: accepted
- Date: 2026-12-30

## Context

The browser cleaned and checked every image, but it wrote to Supabase Storage directly.
Someone who called Storage without the application could store any content under an image
type, because Storage only compared the size and the declared type. PRD CAT-02 and section
15.1 require the server to inspect the content, format, dimensions and size.

There is no API of our own. The database cannot read the content of a file, and the web
host must not hold a secret key.

## Decisions

- The check runs in `store-image`, an Edge Function inside the Supabase project. Supabase
  gives it the secret key, so the web host still has none.
- The file passes through the function before it is stored. An invalid file is never
  stored, so there is nothing to hide, share or clean up.
- The storage policy no longer accepts uploads from accounts, signed upload links or the
  resumable and S3 interfaces. Accounts can only copy their own files, which is how a
  binder is duplicated. A copy must declare an image type, because Storage lets the sender
  change it.
- The function confirms the session with the sign-in service and reads the free space with
  the rights of the account. It builds the path itself, so nobody can write into another
  account.
- These limits live in `packages/images`, so the browser and the server use the same code:

  | File     | Format          | Size  | Dimensions                      |
  | -------- | --------------- | ----- | ------------------------------- |
  | Original | JPEG, PNG, WebP | 30 MB | 60 million pixels               |
  | Preview  | JPEG            | 8 MB  | 1,600 pixels on the longer side |

- The format comes from the content. The declared type and the file name are ignored.
- The dimensions are read from the stored copy, after hidden data is removed. Files with
  two sizes are refused, because programs could disagree about which one counts.
- Hidden data is removed again on the server instead of refusing the file. The rules are
  those of `0034-photo-metadata.md`. The browser still removes it first, so it normally
  never leaves the device.
- A file with more than 100,000 parts is refused. Millions of empty parts fit in 30 MB and
  used 4 GB of memory in a test.
- The function is bundled into one file before it is deployed, because Deno does not read
  the workspace packages. `docs/HOSTING.md` explains the steps.
- The bundle is committed. The Supabase GitHub integration deploys the files of the
  repository without building them, so it could not find a bundle that git ignored.
- The Supabase client is an `npm:` import with a fixed version, so the committed file only
  holds code of this project. A test compares it with the source and the installed version.

## Known gaps

- The pixels are not decoded, because the function has two seconds of processor time. A
  file with a valid structure and broken pixels is stored, and shows as a broken image.
- Data hidden inside a color profile or the pixels is not detected.
- Files stored before the migration were not checked by the server.
- A copy keeps the content of a checked file, but an account can copy an original to the
  place of a preview. That preview is then larger than its limit.
- Two uploads at the same moment can pass the space limit together, as before.
- The tests run the function against a stand-in, not a real Supabase project. Its largest
  request is not documented by Supabase, so `docs/HOSTING.md` asks to try a large file.
