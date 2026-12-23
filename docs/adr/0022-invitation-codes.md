# 0022: Invitation codes

- Status: accepted
- Date: 2026-12-22

## Context

The site has a public address, but only invited people should be able to create an
account. Anyone can call the Supabase sign-up API with the publishable key, so a check
in the page alone would not protect anything.

## Decisions

- A database trigger on `auth.users` requires a valid code for every new account, no
  matter how it is created. It counts the use in the same transaction, so a code never
  admits more people than allowed.
- One code admits 10 accounts. It does not expire, and its creator can delete it at any
  time. Accounts created with it stay.
- Codes have 12 random hexadecimal characters, which cannot be guessed in practice.
  They are stored in readable form so that their creator can copy them again.
- Only people listed in `inviters` can create codes. Accounts that existed before the
  migration were added to that list. New people are not, so they cannot invite others.
- The sign-up page checks the code first, because Supabase hides the reason when the
  trigger refuses an account.
- When email confirmation is off in Supabase, a new person goes straight to the app.

## Known gaps

- Adding a user in the Supabase dashboard is refused, because it has no code field.
- Inviters are added and removed with SQL. There is no page for it.
- The app does not show which account used which code.
