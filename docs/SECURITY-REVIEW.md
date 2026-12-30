# Security review before the invitations

Date: 2026-12-30. Reviewed version: `main` at `9f4e2ee`, plus pull requests
[37](https://github.com/Martin-EG/BinderCraft/pull/37), merged since then, and
[40](https://github.com/Martin-EG/BinderCraft/pull/40), still open.

It covers the session, invitations, permissions, files, share links and headers, as
sections 15.1 and 20 of `PRD.md` ask.

## Result

**No finding of high severity is open.** The owner applied both migrations in Supabase on
2026-12-30: `20261229000000_shared_preview_downloads.sql` (finding 1) and
`20261230020000_design_size.sql` (finding 2).

Two findings of medium severity remain before the invitations:

1. Merge PR 40 and follow its deployment steps (finding 3).
2. Change the password settings in Supabase (finding 5).

| #   | Severity | Finding                                               | State                       |
| --- | -------- | ----------------------------------------------------- | --------------------------- |
| 1   | High     | Shared pictures can outlive their link                | Corrected in PR 37          |
| 2   | High     | One account can fill the database                     | Corrected with this review  |
| 3   | Medium   | The server does not check uploaded images             | Corrected in PR 40, open    |
| 4   | Low      | Session cookies could travel without encryption       | Corrected with this review  |
| 5   | Medium   | The password rules only exist in the browser          | Needs a Supabase setting    |
| 6   | Low      | CI actions are chosen by tag                          | Open                        |
| 7   | Low      | Unknown share links and visitor pictures have no rate | Corrected after this review |
| 8   | Low      | An inviter can create any number of codes             | Accepted                    |
| 9   | Low      | A code can be used up with false addresses            | Accepted                    |
| 10  | Low      | Production accepts sign-in links to `localhost`       | Needs a Supabase setting    |
| 11  | Low      | A development tool had a known weakness               | Corrected in PR 42          |
| 12  | Low      | The previous address still serves the site            | Needs a Vercel setting      |

High: another person can reach private content, or one person can stop the service for
everyone. Medium: a protection is missing, but something else limits the damage. Low:
small effect, or only trusted people can cause it.

## Findings

### 1. Shared pictures can outlive their link

- **Evidence:** the audit in PR 37 describes it, with a test that failed without the
  correction. The policy "Visitors read shared previews" did not limit the operation.
- **Correction:** PR 37. The policy only allows downloads, and the application checks the
  link for every picture. Links signed before that keep working until the signing key of
  the Supabase project changes.

### 2. One account can fill the database

- **Evidence:** `save_face_design` ignored unknown fields but stored them. A design with
  5 MB of extra text was accepted, used 4.7 MB of the database and did not count as used
  space in `get_account_usage`. An account can have 2,000 designs, so it could fill the
  database that everyone shares.
- **Correction:** `20261230020000_design_size.sql` limits the pockets of a design to 2 KB
  and its layers to 32 KB. The largest design that the studio can make fits, and tests in
  `designLayers.test.ts` cover both cases. Older designs are not checked. This finds them:

  ```sql
  select id, binder_id from public.face_designs
  where octet_length(region::text) > 2048 or octet_length(layers::text) > 32768;
  ```

- **What remains:** the limit is for each design. An account with 2,000 designs can still
  use about 68 MB of the database, which does not count as used space. Several accounts
  together could fill a small database, so watch its size in Supabase.

### 3. The server does not check uploaded images

- **Evidence:** on `main`, Storage only compares the size and the declared type. The
  content is checked in the browser, which can be skipped. The bucket only accepts image
  types and the site sends `nosniff`, so such a file cannot run as a script.
- **Correction:** PR 40. An Edge Function checks each file before it is stored.

### 4. Session cookies could travel without encryption

- **Evidence:** a browser test read the cookies after signing in: `secure` was `false`.
  Browsers open every `.app` address with HTTPS, so production was already protected.
  Another domain would not be.
- **Correction:** `sessionCookieOptions` marks them as `Secure` in the browser and on the
  server. A test in `account.spec.ts` checks both. The cookies stay readable by scripts,
  as `adr/0003-supabase-accounts-and-storage.md` explains. The content policy with a
  nonce is the protection against foreign scripts.

### 5. The password rules only exist in the browser

- **Evidence:** the form asks for eight characters, but the sign-up service can be called
  directly and Supabase accepts six by default. A stolen session can also set a new
  password. The settings of the real project could not be read in this review.
- **Correction:** set the values in section 3 of `HOSTING.md`.

### 6. CI actions are chosen by tag

- **Evidence:** `ci.yml` uses tags such as `pnpm/action-setup@v4`, which their owners can
  move to other code. The jobs only have read access and no secrets. Dependabot alerts are
  off, so new advisories only appear when CI runs.
- **Correction:** choose the actions by commit and turn on Dependabot alerts.
- **Already corrected:** the review began without any check of dependencies or secrets.
  [PR 42](https://github.com/Martin-EG/BinderCraft/pull/42) added both. By hand, gitleaks
  also found nothing in the 98 commits of all branches.

### 7. Unknown share links and visitor pictures have no rate

- **Evidence:** the database counts views of a working link. Wrong tokens are answered
  without a limit, and so are the pictures of PR 37. Tokens have 244 random bits, so this
  is about cost and not about guessing.
- **Correction:** the application limits each address, see
  `docs/adr/0048-address-limits.md`. `HOSTING.md` shows an optional rule at the host.

### 8. An inviter can create any number of codes

- **Evidence:** one request created 5,000 codes. Only people in `inviters` can do it, and
  accounts created with a code are not in that list.
- **Correction:** accepted while the operator chooses every inviter. Add a limit before
  guests can invite.

### 9. A code can be used up with false addresses

- **Evidence:** `use_invitation` counts an account when it is created, before the address
  is confirmed. Someone with a code can use up its ten accounts.
- **Correction:** accepted. The person who invites sees the count and can replace the
  code.

### 10. Production accepts sign-in links to `localhost`

- **Evidence:** `HOSTING.md` asked to keep `http://localhost:3000/**` in the allowed
  addresses. Using such a link needs a program on the computer of the person.
- **Correction:** use another Supabase project for development, and remove the address
  from production. `HOSTING.md` says so now.

### 11. A development tool had a known weakness

- **Evidence:** `pnpm audit` reported `minimatch` before 11.0.25
  ([GHSA-p9q2-3w37-w9wr](https://github.com/advisories/GHSA-p9q2-3w37-w9wr), moderate).
  Only ESLint uses it, so it was not part of the site.
- **Correction:** PR 42 updates it. `pnpm audit` reports nothing now.

### 12. The previous address still serves the site

- **Evidence:** `binder-craft.vercel.app` answers with the whole application and uses the
  same Supabase project as `www.bindercraft.app`. People could sign in at two addresses,
  and rules made at the host for one domain might not cover the other.
- **Correction:** redirect it to `www.bindercraft.app` in the domain settings of Vercel.
  In Supabase, use the new address as **Site URL** and remove the old one from
  **Redirect URLs**.

## Checked without findings

- **Session:** pages send people without a session to sign in, also with a false
  `x-middleware-subrequest` header. `next` only accepts addresses of the site: other
  hosts, backslashes, tabs and `//` are refused. Email links need the browser that
  asked for them. Pages are sent with `no-store`.
- **Invitations:** a trigger on `auth.users` asks for a code in every kind of sign-up.
  Codes have 48 random bits. Deleting a code or reading its count needs its creator.
- **Permissions:** every table has row level security. The audit of PR 37 tries every
  table and function as the owner, another account and a visitor. Its 65 cases also pass
  with PR 40 and this change applied together.
- **Files:** the bucket is private, paths start with the account, and a file cannot be
  replaced. Visitors never reach originals.
- **Share links:** only a hash is stored. The token stays in the part of the address that
  is not sent to servers. Turning off, replacing, blocking and deleting stop the binder.
- **Headers:** the built site was asked for pages, API routes and files. The policy uses
  a new nonce for each answer, without `unsafe-inline` or `unsafe-eval` for scripts.
  Framing is refused. `www.bindercraft.app` sends the same headers, and
  `bindercraft.app` redirects to it.
- **Content:** no user text is written as HTML. The only inline script is a constant. The
  email templates only print the link that Supabase creates.
- **Secrets:** the browser files contain no secret key, also on the published sign-in page.

## Not checked

- The settings of the real Supabase and Vercel projects. The published site was only read
  without an account. Check that preview deployments
  do not use the production Supabase project.
- The landing page with a waitlist of
  [PR 41](https://github.com/Martin-EG/BinderCraft/pull/41), which was merged after
  this review. It accepts data from people without an account, so review it too.
- A restored backup, which section 20 of the PRD asks for.
- The policies against a real Supabase Storage. The tests use a stand-in, so follow the
  test plans of PR 37 and PR 40 after deploying them.

## When PR 40 is merged

PR 40 conflicts with `main` in `apps/web/e2e/support/createStorageService.ts`, where the
constant `INSERT_FILE` of PR 40 stays. `supabase/testing/createAccountContent.ts` must
then add its files as the server (`database.admin.query`), because accounts can no longer
upload. With these two changes, every database test passes.
