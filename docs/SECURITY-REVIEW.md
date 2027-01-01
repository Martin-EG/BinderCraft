# Security review before the invitations

Date: 2026-12-30. Reviewed version: `main` at `9f4e2ee`, plus pull requests
[37](https://github.com/Martin-EG/BinderCraft/pull/37), merged since then, and
[40](https://github.com/Martin-EG/BinderCraft/pull/40), merged on 2026-12-31. The waitlist of
[PR 41](https://github.com/Martin-EG/BinderCraft/pull/41) was reviewed on 2026-12-31, at
`e4d1b08`.

It covers the session, invitations, permissions, files, share links and headers, as
sections 15.1 and 20 of `PRD.md` ask.

## Result

**Every finding is corrected or accepted.** The owner applied these migrations in
production:

- On 2026-12-30, `20261229000000_shared_preview_downloads.sql` (finding 1) and
  `20261230020000_design_size.sql` (finding 2).
- On 2026-12-31, `20261231010000_waitlist_protection.sql` (findings 13 and 15).

By 2026-12-31, the owner had also deployed the image check of PR 40 (finding 3) and changed
the settings of Supabase and Vercel (findings 5, 10 and 12).

**A restore has not been rehearsed.** Daily backups were added after this review, as
`adr/0050-daily-backups.md` explains. This is not one of the findings, see
[Not checked](#not-checked).

| #   | Severity | Finding                                               | State                       |
| --- | -------- | ----------------------------------------------------- | --------------------------- |
| 1   | High     | Shared pictures can outlive their link                | Corrected in PR 37          |
| 2   | High     | One account can fill the database                     | Corrected with this review  |
| 3   | Medium   | The server does not check uploaded images             | Corrected in PR 40          |
| 4   | Low      | Session cookies could travel without encryption       | Corrected with this review  |
| 5   | Medium   | The password rules only exist in the browser          | Corrected in Supabase       |
| 6   | Low      | CI actions are chosen by tag                          | Corrected in PR 50          |
| 7   | Low      | Unknown share links and visitor pictures have no rate | Corrected after this review |
| 8   | Low      | An inviter can create any number of codes             | Accepted                    |
| 9   | Low      | A code can be used up with false addresses            | Accepted                    |
| 10  | Low      | Production accepts sign-in links to `localhost`       | Corrected in Supabase       |
| 11  | Low      | A development tool had a known weakness               | Corrected in PR 42          |
| 12  | Low      | The previous address still serves the site            | Corrected in Vercel         |
| 13  | High     | The waitlist can fill the database                    | Corrected in PR 50          |
| 14  | Low      | Another site can add emails through its visitors      | Corrected in PR 50          |
| 15  | Low      | An email of the waitlist can be a formula             | Corrected in PR 50          |
| 16  | Low      | One person can keep the waitlist busy                 | Accepted                    |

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

- **Evidence:** before PR 40, Storage only compared the size and the declared type. The
  content was checked in the browser, which could be skipped. The bucket only accepts image
  types and the site sends `nosniff`, so such a file cannot run as a script.
- **Correction:** PR 40. An Edge Function checks each file before it is stored.
  The owner had followed the deployment steps in section 6 of `HOSTING.md` by 2026-12-31.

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
- **Correction:** the owner had set the values in section 3 of `HOSTING.md` by 2026-12-31.

### 6. CI actions are chosen by tag

- **Evidence:** `ci.yml` used tags such as `pnpm/action-setup@v4`, which their owners can
  move to other code. The jobs only have read access and no secrets. Dependabot alerts were
  off, so new advisories only appeared when CI ran.
- **Correction:** `ci.yml` names the commit of each action, the same ones that the tags
  chose on 2026-12-31. A test in `pinnedActions.test.js` refuses tags. The owner turned on
  Dependabot alerts on the same day.
- **What remains:** the alerts cover the packages, but GitHub does not send them for actions
  chosen by commit, so update those by hand. The images of gitleaks and Playwright are
  still chosen by tag.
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
- **Correction:** development uses another Supabase project, and the owner had removed the
  address from production by 2026-12-31. `HOSTING.md` says so now.

### 11. A development tool had a known weakness

- **Evidence:** `pnpm audit` reported `minimatch` before 11.0.25
  ([GHSA-p9q2-3w37-w9wr](https://github.com/advisories/GHSA-p9q2-3w37-w9wr), moderate).
  Only ESLint uses it, so it was not part of the site.
- **Correction:** PR 42 updates it. `pnpm audit` reports nothing now.

### 12. The previous address still serves the site

- **Evidence:** `binder-craft.vercel.app` answered with the whole application and used the
  same Supabase project as `www.bindercraft.app`. People could sign in at two addresses,
  and rules made at the host for one domain might not cover the other.
- **Correction:** Vercel redirects it to `www.bindercraft.app`, which was checked on
  2026-12-31 for the first page and for sign-in. In Supabase, the owner set the new address
  as **Site URL** and removed the old one from **Redirect URLs**.

### 13. The waitlist can fill the database

- **Evidence:** `join_waitlist` had no limit for the whole list, and anyone can call it
  without the application. With 300 requests a minute and the longest emails, a test
  measured about 660 bytes for each entry. That is about 285 MB a day in the database that
  everyone shares.
- **Correction:** `20261231010000_waitlist_protection.sql` stops at 50,000 entries, about
  33 MB. Tests in `waitlist.test.ts` check that a full list still lets people leave and
  answers the same for new and repeated emails.

### 14. Another site can add emails through its visitors

- **Evidence:** the route read JSON from a request of type `text/plain`, which a browser
  sends to another site without asking. A page could make its visitors add emails, each
  from a different address, and avoid the limit for each address. Removing emails this way
  was not possible.
- **Correction:** the route only accepts `application/json`. Tests in `route.test.ts` and
  `landing.spec.ts` check it.

### 15. An email of the waitlist can be a formula

- **Evidence:** the list accepted `=HYPERLINK("http://example.com/@a.b")`. A spreadsheet
  runs such text when the operator opens an exported list. Commas and semicolons could
  split one entry into two recipients.
- **Correction:** the form, the route and the same migration refuse emails that start with
  `=`, `+` or `-`, or contain brackets, quotes, commas, colons, semicolons or backslashes.
  Older entries are not checked. This finds them:

  ```sql
  select email from waitlist.entries
  where email ~ '^[=+-]' or email ~ '[][\\(),:;<>"]';
  ```

### 16. One person can keep the waitlist busy

- **Evidence:** the 300 requests of a minute are for the whole site. Someone who calls the
  database directly can use them up, so nobody else can join or leave. At that rate the
  list is full in less than three hours. Refused requests, such as those to a full list or
  with a false email, undo their own count, so the limit does not stop them. They store
  nothing, but a full list counts its entries each time, which takes some milliseconds.
- **Correction:** accepted, as `adr/0045-landing-page-and-waitlist.md` explains. It does not
  affect accounts or binders. `HOSTING.md` says how to clean the list, and the operator can
  remove an email there.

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
- **Waitlist:** visitors and accounts cannot read, change or delete the list or its
  counts. Joining and leaving give the same answer for known and unknown emails. The route
  answers without details and writes no email to the logs. Other spellings of its path are
  redirected for visitors, so they do not avoid the limit. The email in the page is written
  as text.
- **Secrets:** the browser files contain no secret key, also on the published sign-in page.

## Checked by the owner

This review could not reach the real projects. The owner reported these checks as done on
2026-12-31, without findings:

- Preview deployments do not use the production Supabase project.
- The policies work on the real Supabase Storage, with the test plans of PR 37 and PR 40.

Repeat them after a change to the projects or the storage policies.

## Not checked

- **Restoring a backup:** section 20 of `PRD.md` asks for a tested restore, which is still
  missing. It needs a backup first, and the owner confirmed on 2026-12-31 that none exist.
