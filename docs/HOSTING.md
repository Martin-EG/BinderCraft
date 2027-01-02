# Hosting

BinderCraft is one Next.js application in `apps/web` plus a Supabase project. Any host
that runs Next.js 16 on Node 24 works. These steps use Vercel, which has not been tried
with this repository yet.

## Before you start

- Every file in `supabase/migrations` has been applied to the Supabase project, as
  [database migrations](#database-migrations) explains.
- The `store-image` function is deployed, as [section 6](#6-deploy-the-image-check)
  explains. Without it, nobody can save a photo or a design.
- You have the project URL and the **publishable** key. Never give the host a secret or
  `service_role` key. The application does not need one.
- Vercel's free Hobby plan is for personal, non-commercial use only. See its
  [fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines).

## 1. Create the site

1. In Vercel, choose **Add New > Project** and import the GitHub repository.
2. Set **Root Directory** to `apps/web`. The framework is detected as Next.js.
3. Set the Node.js version to 24.
4. Add these environment variables for Production:

   | Name                                   | Value                         |
   | -------------------------------------- | ----------------------------- |
   | `NEXT_PUBLIC_SUPABASE_URL`             | Project URL from Supabase     |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key from Supabase |
   | `SUPPORT_EMAIL`                        | Address that you read         |
   | `OPERATOR_NAME`                        | Who is responsible, in a line |

   The last two appear on `/privacy`, `/terms` and `/support`. Without them the site
   works, but those pages say that no support email is published.

5. Choose **Deploy**.

The build stops with a clear message when a variable is missing. Values are fixed when
the site is built, so deploy again after changing one. If the install step picks another
pnpm version and fails, add `ENABLE_EXPERIMENTAL_COREPACK` with the value `1` so that the
version in `package.json` is used.

## 2. Allow the address in Supabase

In **Authentication > URL Configuration**:

1. Set **Site URL** to the address of the site, such as `https://example.vercel.app`.
2. Add `https://example.vercel.app/**` to **Redirect URLs**.
3. Use another Supabase project for development. Add `http://localhost:3000/**` there and
   not in production.

Without this, links in confirmation and password emails open the wrong address.

## 3. Decide who can join

A new account needs an invitation code. The database checks it, so the rule cannot be
skipped. Until you share a code, only existing accounts can sign in.

1. Keep new sign-ups turned on in the Supabase authentication settings. Turning them off
   also refuses people with a code.
2. Choose how new people confirm their email. The built-in email service of Supabase only
   delivers to members of the project team, so pick one:
   - Set up custom SMTP, as [section 4](#4-send-the-account-emails) explains. This is the
     better choice, and password resets work too.
   - Turn off **Confirm email** for the email provider. New people get in right away, but
     their address is not checked and they cannot reset a forgotten password by email.
3. In the app, open **Invite people**, create a code and send it with the site address.
   Each code creates up to 10 accounts. Delete it to stop it earlier.
4. In the settings of the email provider, set the minimum password length to 8 and turn on
   **Secure password change**. The form asks for eight characters, but someone who calls
   Supabase directly only meets the rule that is set there. Turn on the protection
   against leaked passwords too if your plan includes it.

Accounts that existed when `20261223080000_invitations.sql` was run can invite others. In
a new Supabase project there are none yet. Run this in the SQL editor, sign up with the
returned code, and then run the second statement with your own email:

```sql
insert into public.invitations default values returning code;
```

```sql
insert into public.inviters (user_id) select id from auth.users where email = 'you@example.com';
```

Use the second statement again if the only account that can invite is deleted.

## 4. Send the account emails

Supabase Auth sends the confirmation and password emails. These steps use
[Resend](https://resend.com), which production uses. You need a domain of your own.

### Connect Resend

1. In Resend, add the domain and create the DNS records that it shows. Keep an existing
   `_dmarc` record, because a domain can only have one. Wait until the domain is verified.
2. Create an API key with **Sending access**, limited to that domain. Never commit it or
   give it to the host. Only Supabase needs it.
3. In Supabase, open **Authentication > Email > SMTP Settings**, turn on custom SMTP and
   save these values:

   | Field        | Value                                      |
   | ------------ | ------------------------------------------ |
   | Sender email | An address of the domain, such as no-reply |
   | Sender name  | `BinderCraft`                              |
   | Host         | `smtp.resend.com`                          |
   | Port         | `465`                                      |
   | Username     | `resend`                                   |
   | Password     | The API key                                |

4. Before inviting many people, check **Authentication > Rate Limits** in Supabase and the
   sending limits of the Resend plan.

### Copy the templates

The emails are written in English and Spanish in `supabase/templates`. In
**Authentication > Email > Templates**, replace the subject and body of each one:

| Supabase template | Subject                    | Body                |
| ----------------- | -------------------------- | ------------------- |
| Confirm sign up   | `confirmation.subject.txt` | `confirmation.html` |
| Reset password    | `recovery.subject.txt`     | `recovery.html`     |

Copy them again after every change to these files. Then request a password reset in each
language and check the subject, the text and the link. See
`docs/adr/0041-account-emails.md`.

## 5. Adjust the limits

Each account has limits for images, binders, cards and requests. See
`docs/adr/0037-account-limits.md`.

### Compare them with your Supabase plan

These are the allowances of the plans in December 2026. Check the
[pricing page](https://supabase.com/pricing), because they change.

| Supabase                              | Free   | Pro    |
| ------------------------------------- | ------ | ------ |
| File storage                          | 1 GB   | 100 GB |
| Accounts that fill it with 250 MB     | 4      | 400    |
| Database                              | 500 MB | 8 GB   |
| Accounts that fill it with 68 MB      | 7      | 117    |
| Downloads each month (without cache)  | 5 GB   | 250 GB |

The 68 MB are the largest possible designs of one account. Real accounts use much less,
and Supabase also needs part of the database. On the Free plan, 100 MB for each account
leaves room for 10 full accounts. Watch both sizes in Supabase as people join.

### Change the account limits

Change the limit for everyone in the SQL editor:

```sql
update limits.allowances set storage_bytes = 100000000 where user_id is null;
```

Give one account its own limit. Values that are not listed use the original defaults:

```sql
insert into limits.allowances (user_id, storage_bytes)
select id, 1000000000 from auth.users where email = 'you@example.com'
on conflict (user_id) do update set storage_bytes = excluded.storage_bytes;
```

## 6. Deploy the image check

Photos and designs are stored by the Edge Function `store-image`, which checks each file
first. See `docs/adr/0044-server-image-checks.md`. Supabase gives it the keys it needs, so
there is nothing to configure.

Supabase deploys the committed file `supabase/functions/store-image/bundle/index.js`. With
**Deploy to production** turned on in the [GitHub integration](#automatic-deployment), a
merge to `main` deploys it. To deploy it yourself:

1. Build the function:

   ```bash
   pnpm --filter @bindercraft/database build
   ```

2. Sign in to Supabase:

   ```bash
   npx supabase login
   ```

3. Deploy it with your project reference, which is the first part of the project URL:

   ```bash
   npx supabase functions deploy store-image --use-api --remote=your-project-ref
   ```

Never run `supabase config push`. It would replace the sign-in and email settings that you
made in the dashboard with defaults. `functions deploy` does not change them.

After every change to `supabase/functions`, `packages/images` or `packages/print`, or to the
version of `@supabase/supabase-js`, run the build and commit the bundle. A test fails when the
bundle is out of date.

When you update a site that already has accounts, keep this order: deploy the function,
deploy the application, then apply `20261231000000_checked_uploads.sql` with
[`db push --remote`](#database-migrations). The migration
closes the old way of uploading, so pages that were open before must be loaded again.

## 7. Review reports

Visitors can report a shared binder. Administrators review the reports at
`/admin/reports`, which the list of binders links to. See
`docs/adr/0049-report-review.md`.

### Add an administrator

Run this in the SQL editor with the email of an existing account:

```sql
insert into moderation.admins select id from auth.users where email = 'you@example.com';
```

To remove the role, delete the row of that account from `moderation.admins`. Use a strong
password that no other site has, because this account can open every reported binder.

### Get an email for new reports

The database sends the alert with [Resend](#4-send-the-account-emails). Create a second
API key with **Sending access**, limited to your domain. Then save the four values in the
SQL editor, with your own address, sender and site:

```sql
select vault.create_secret('re_your_key', 'report_email_api_key');
select vault.create_secret('BinderCraft <alerts@example.com>', 'report_email_from');
select vault.create_secret('you@example.com', 'report_email_to');
select vault.create_secret('https://www.example.com', 'report_email_site');
```

To change a value, open **Project Settings > Vault**. Report your own shared binder to
check that the email arrives. When it does not, this shows the answer of Resend:

```sql
select status_code, content, error_msg from net._http_response order by created desc limit 5;
```

A binder sends one email until you decide its reports, so dismiss them before you test
the same binder again.

### Without the screen

The SQL editor still works, and records each decision too:

```sql
select * from moderation.open_reports;
```

```sql
select moderation.block_binder('00000000-0000-0000-0000-000000000000');
```

`moderation.dismiss_reports` and `moderation.unblock_binder` take the same identifier.

## 8. Read the waitlist

Visitors without a session see the landing page at `/`, where they can join the beta
waitlist. Nobody is notified and no email is sent. Read the list in the SQL editor:

```sql
select email, locale, joined_at from waitlist.entries order by joined_at;
```

People can delete their own email at `/privacy`. To do it for them, run:

```sql
delete from waitlist.entries where email = lower('you@example.com');
```

- Addresses are not confirmed, so someone can enter the email of another person. Say in the
  first email why it arrived, and offer a way to leave the list.
- Read the list again before every email, because people can leave it. Delete copies that you
  no longer need.
- The list takes 50,000 emails. When it is full, new people read that it is busy, so delete
  false entries. To allow more, change the number in `join_waitlist` with a migration.
- The database accepts 300 requests to join each minute for the whole site. The application
  also limits each address, as [section 10](#10-limit-requests-from-one-address) explains.

See `docs/adr/0045-landing-page-and-waitlist.md`.

## 9. Answer support and data requests

Use an address that receives mail, and send a test message to it from another account.
Sending with Resend does not create a mailbox.

The sender of an email can be faked. Before you delete, show or correct data for a request
that arrives by email, write a new message to the address of the account, not a reply to the
request, and wait for the answer. Do nothing without it.

When someone who cannot sign in has confirmed that they want their account deleted, in the
Supabase dashboard:

1. Copy their user ID from **Authentication > Users**.
2. In **Storage > artwork**, delete the folder named with that ID. Deleting the account
   first leaves files that belong to nobody.
3. Delete the user in **Authentication > Users**.

For a request to see or correct data, look it up in the table editor with the same ID.

The privacy notice and the terms describe what the application does. When a change
collects, shares or keeps something new, update their text in `apps/web/src/i18n/legal`
and their date in `legalDates.ts`. See `docs/adr/0046-privacy-terms-and-support.md`.

## 10. Limit requests from one address

The application refuses an address that asks too often, with status 429 and a
`Retry-After` header:

| Path                    | Requests in one minute |
| ----------------------- | ---------------------- |
| `/api/shared-binder`    | 60                     |
| `/api/shared-preview/*` | 1,200                  |
| `/api/waitlist`         | 10                     |

Nothing has to be set up on Vercel. The values are in
`apps/web/src/limitPublicRequest.ts`.

The address comes from `x-real-ip` or else from `x-forwarded-for`. Vercel sets both. On
another host, the proxy in front of the application must replace them with the address of
the visitor. A header that visitors can send lets them avoid the limit, and the address of
the proxy puts all visitors under one limit.

Each running copy of the application counts on its own and starts at zero, so a host with
several copies allows more. For one shared count, add a rule in Vercel:

1. Open the project, choose **Firewall**, then **Configure** and **New Rule**.
2. Match the request path when it starts with `/api/shared-`.
3. Choose the action **Rate Limit**, a fixed window of 60 seconds, 1,200 requests and the
   IP address as the key.
4. Keep the response **429** for requests over the limit, then save and publish the rule.

If your plan allows a second rule, add one for the path `/api/waitlist` with 10 requests in
60 seconds. Without it, only the application limits the waitlist for each address.

The number of rate limit rules depends on the plan. See the
[rate limiting guide](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting).

## 11. Check the site

1. Sign in and open a binder in the flat and 3D views.
2. Search the card catalog and place a card.
3. Open a saved design and download the PDF.
4. Create a share link and open it in a private window or on another device.
5. Save a card photo of 25 to 30 MB, which proves that the function accepts large files.
6. Duplicate a binder with artwork and open the copy, which proves that copies still work.
7. Open the site in a private window, join the waitlist, find the email in the list and
   delete it at `/privacy`.
8. Request a password reset in each language and follow the link in the email.

## 12. Back up and restore

`.github/workflows/backup.yml` copies the database and the stored files every day to
storage outside Supabase, encrypted with [age](https://age-encryption.org). See
`docs/adr/0050-daily-backups.md`. The targets of `PRD.md` are at most 24 hours of lost data
and 4 hours to restore.

### Set it up once

Do steps 1 to 5 and [rehearse a restore](#rehearse-a-restore) before merging the change
that adds or alters the privacy text, which already says that backups exist.

1. **Create the key.** On your own computer, [install age](https://age-encryption.org) and
   run the command below outside the repository. Save the whole file in a password manager
   and keep a second copy offline. Without it, no backup can be read. Only the line that
   starts with `age1`, the public key, goes to GitHub.

   ```bash
   age-keygen -o ~/bindercraft-backup-key.txt
   ```

   To change the key later, replace the variable. The next run copies every file again.
   Keep the old key until a run with the new one passes, and then 30 more days.

2. **Create the storage.** These steps use [Backblaze B2](https://www.backblaze.com); any
   S3 compatible storage works, but then change its name in the privacy notice.
   - Create a **private** bucket without Object Lock.
   - In its lifecycle settings, choose **Keep only the last version**. Otherwise B2 only
     hides deleted files and keeps them.
   - Note the endpoint of the bucket, such as `s3.us-west-004.backblazeb2.com`. Its second
     part is the region.
   - Create an application key limited to this bucket, with read and write access.
3. **Collect the access to production.**
   - In Supabase, choose **Connect** and copy the **Session pooler** address. GitHub cannot
     reach the direct connection. Replace the password, and percent-encode characters such
     as `@`, `#` or `/`.
   - In **Project Settings > API Keys**, create a secret key named `backups`.
4. **Create the GitHub environment.** In the repository, open **Settings > Environments**,
   create `backup` and limit its deployment branches to `main`.

   | Kind     | Name                   | Value                                 |
   | -------- | ---------------------- | ------------------------------------- |
   | Secret   | `BACKUP_DATABASE_URL`  | Session pooler address with password  |
   | Secret   | `BACKUP_SECRET_KEY`    | Secret key of production              |
   | Secret   | `BACKUP_S3_KEY_ID`     | Key ID of the storage                 |
   | Secret   | `BACKUP_S3_SECRET`     | Application key of the storage        |
   | Variable | `BACKUP_SUPABASE_URL`  | Project URL of production             |
   | Variable | `BACKUP_S3_ENDPOINT`   | Endpoint, starting with `https://`    |
   | Variable | `BACKUP_S3_REGION`     | Region of the bucket                  |
   | Variable | `BACKUP_S3_BUCKET`     | Name of the bucket                    |
   | Variable | `BACKUP_AGE_RECIPIENT` | Public key, which starts with `age1`  |

5. **Make the first copy** from your computer, as the rehearsal explains.
6. **After the merge,** open **Actions > Backup > Run workflow** and check that it passes.

### Know when it fails

A run that fails or times out opens an issue named `Backup failed`, assigned to the
repository owner, and later failures add a comment. Check that GitHub emails you about
issues. Close the issue when a run passes again.

GitHub can delay or skip a scheduled run, and it turns off the schedule of a public
repository after 60 days without activity. Neither one opens an issue. To be told about
missing runs, create a daily check in a monitor such as
[Healthchecks.io](https://healthchecks.io) and add its address as the secret
`BACKUP_HEARTBEAT_URL`.

### What is kept

- `snapshots/<time>/` holds the encrypted rows of the application tables, of the accounts
  and of their sign-in identities, and a list of the stored files.
- `files/` holds each stored file once, encrypted. Only new or replaced files are copied.
- Copies expire after 30 days, and the newest complete one always stays. Change the period
  in `supabase/backup/pruneBackups.ts` together with the privacy notice.

The schema comes from `supabase/migrations`, not from the backup. A change made only in the
dashboard is not saved. Dashboard settings are not saved either: addresses, SMTP, email
templates, rate limits, Vercel variables and the keys themselves. Neither is Supabase Vault,
which holds the values of the [report emails](#get-an-email-for-new-reports).

### Rehearse a restore

Rehearse after the setup, then every three months and after a change to the schema.

1. Create **a new Supabase project** for the test. It receives real personal data, so share
   it with nobody and delete it at the end. The free plan limits how many projects you have.
2. Install `psql` and `pg_dump` 17, and run `pnpm install` in the repository.
3. Write the variables in a file **outside the repository**, such as
   `~/bindercraft-restore.env`, and load it with `source`. Each line starts with `export`.
   - The `BACKUP_` variables of the table above, without the heartbeat.
   - `RESTORE_DATABASE_URL`: Session pooler address of the **test** project.
   - `RESTORE_SUPABASE_URL` and `RESTORE_SECRET_KEY`: the same for the test project.
   - `RESTORE_AGE_KEY_FILE`: full path of the key file.
4. Without a copy yet, make one now. Do not run it while the workflow runs:

   ```bash
   pnpm --filter @bindercraft/database backups create
   ```

5. **Start the timer.** Create the schema of the test project:

   ```bash
   npx supabase db push --db-url "$RESTORE_DATABASE_URL"
   ```

6. Restore. Use a folder name of `snapshots/` instead of `latest` for an older copy:

   ```bash
   pnpm --filter @bindercraft/database backups restore latest
   ```

   It refuses a project that already has accounts. When it stops halfway, run it again.
   If the rows do not load, check out the `commit` in the `manifest.json` of that copy,
   create another test project and repeat from step 5. A copy made on a computer records
   `unknown`, so use the `main` of that day.

7. Deploy `store-image` to the test project, as [section 6](#6-deploy-the-image-check)
   explains. Run the application with the address and publishable key of the test project
   in `apps/web/.env.local`. Put your usual file aside first.
8. Sign in with an existing account, open a binder with photos and a saved design, and
   create a new photo. **Stop the timer** and write the result in the table below.
9. Delete the test project and the variables file, and put back your `.env.local`.

| Date       | Copy restored        | Files | Time                             | Problems |
| ---------- | -------------------- | ----- | -------------------------------- | -------- |
| 2027-01-02 | 2027-01-02T09-04-55Z | 55    | 73 s to restore, under 11 min in all | None     |

The first copy took 354 s. The total runs from the end of that copy until the application
had been checked in the test project.

### Restore after a loss

Follow the rehearsal with a new project as the new production. Then repeat sections 2 to 6
of this guide and [save the values of the report emails](#get-an-email-for-new-reports)
again, or reports arrive without an email. Set the new URL and keys in Vercel and in the
`backup` environment. People must sign in again, with the same password.

A copy brings back what people deleted after it was made. Before opening the site, delete
again the accounts and waitlist emails that you know were removed since, and turn off share
links that their owners reported as turned off.

## Before a public launch

- Review the rights to card images. See `docs/adr/0006-pokemon-card-catalog.md`.
- Decide who reviews reports of shared binders and how often.
- Have the privacy notice and the terms reviewed, ideally with legal advice.
- The privacy notice states how long the free plans of Vercel, Supabase and Resend keep
  records, and that backups last about 30 days. Update it when you change a plan, the
  storage of the backups or their period.
- Check the limit for each address, as [section 10](#10-limit-requests-from-one-address)
  explains. Pictures of shared binders pass through the host and count as its traffic.
- Work through the open points of `docs/SECURITY-REVIEW.md`.
- Set up error monitoring, and [rehearse a restore](#rehearse-a-restore).

## Database migrations

Supabase records each applied migration in `supabase_migrations.schema_migrations`. The
CLI and the GitHub integration read this history to decide what to run. The SQL editor
does not write to it, so use the CLI to change the schema.

The project reference is the first part of the project URL. Sign in and connect the
repository once:

```bash
npx supabase login
```

```bash
npx supabase link --project-ref your-project-ref
```

These commands work on a local database unless you add `--remote`, which selects the
linked project. Compare the files with the history, preview what would run and then apply
it:

```bash
npx supabase migration list --remote
```

```bash
npx supabase db push --remote --dry-run
```

```bash
npx supabase db push --remote
```

### Repair a missing history

A project whose migrations were run in the SQL editor has the tables but no history. The
Supabase Preview check or `db push` then starts from the first file and fails with
`relation "binder_template_versions" already exists`.

In the output of `migration list`, find the files that have no remote version. Mark only
those whose SQL has already run, replacing the example with their version numbers:

```bash
npx supabase migration repair --remote --status applied 20261222190000 20261222230000
```

This changes the history and runs no SQL. A file that is marked by mistake is never
applied, so leave out any that you are not sure about and check the database first.

### Automatic deployment

With **Deploy to production** turned on in the Supabase GitHub integration, a merge to
`main` applies new migrations without waiting for you. Turn it off if a change must be
deployed in a set order, such as the one in
[section 6](#6-deploy-the-image-check).
