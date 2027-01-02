# 0050: Daily backups

- Status: accepted
- Date: 2027-01-01

## Context

Production had no backup, and the free plan of Supabase makes none. `docs/PRD.md` asks for
at most 24 hours of lost data, 4 hours to restore and a rehearsed restore.

## Decisions

- A scheduled GitHub Actions workflow copies production every day. It adds no server.
- The copies go to S3 compatible storage outside Supabase.
- `age` encrypts the rows and files. The job only has the public key, so neither GitHub nor
  the storage can read an older copy. The owner keeps the secret key.
- Only rows are saved. The schema comes from the migrations, and a restore goes into a new
  project, so it cannot replace a project that has accounts.
- A file is copied once for each version of its content and each encryption key. Daily full copies would exceed the
  download allowance of the free plan.
- Copies expire after 30 days. The newest complete one stays while later ones fail.
- The list of files is not encrypted, because removing old files needs it and the job
  cannot decrypt. It holds the same internal identifiers as the names of the copies.
- A failed run opens an issue for the owner. An optional monitor reports missing runs.

## Known gaps

- A late or skipped run can lose more than 24 hours. GitHub does not promise the time.
- The database and the files are not read at the same moment.
- The job holds a secret key and the database password of production.
- Whoever has the storage key can delete the copies. The bucket has no Object Lock.
- All rows and each file are held in memory while they are encrypted.
- If GitHub turns the schedule off, no copy expires until it runs again.
- The database connection is encrypted, but the server certificate is not checked.
- Dashboard settings, Supabase Vault and changes made outside the migrations are not saved.
