# 0049: Report review in the application

- Status: accepted
- Date: 2026-12-31

## Context

PRD sections 4 and 15.1 ask for an administration screen, admin roles that the server
enforces and a record of privileged actions. Reports could only be read and decided with
SQL, and nobody was notified about them (ADR 0038).

## Decisions

- `/admin/reports` lists the open reports, the blocked links and the last 50 decisions.
  An administrator can open a reported binder, block its link, unblock it or dismiss its
  reports.
- Administrators are the accounts in `moderation.admins`. Only the operator adds them,
  with SQL. The application has no way to do it.
- The database checks the role in every function that reads or decides. The screen only
  hides what the database would refuse.
- `moderation.decisions` records the action, the binder, the account, the number of closed
  reports and the time. The SQL functions of ADR 0038 record there too, without an account.
  It has no foreign keys, so entries stay after a binder or an account is deleted.
- A call that changes nothing records nothing.
- A database trigger sends the alert with `pg_net` through the Resend API, so reports
  that skip the application also count. The key and the addresses are in Supabase Vault.
- A binder sends one alert until its reports are decided, so repeated reports cannot
  flood the inbox. The email has the reason and the address of the panel, but no name,
  link to the binder or text of the reporter.
- A failed or unconfigured alert never stops a report.

## Known gaps

- The alert is not retried. Supabase keeps the answer of Resend for a few hours in
  `net._http_response`.
- A decision closes every open report of the binder, also one that arrived after the
  administrator loaded the screen.
- An administrator signs in with a password only. There is no second factor.
- Tests replace `pg_net` and Vault. Check a real alert after the deployment.
