# 0041: Account emails in the language of the person

- Status: accepted
- Date: 2026-12-29

## Context

The app has two languages, but its confirmation and password emails were only in English.
Supabase Auth sends them, and their text existed only in its dashboard.

## Decisions

- The account keeps its language in the user metadata as `locale`. Sign-up saves the
  language of the page.
- Accounts created before this change have no language. Sign-in saves the language of the
  page on them, and never replaces a saved one. It waits for the save, because the page
  load that follows would cancel it, but a failed save does not stop the sign-in.
- The language switch also saves it for a signed-in person.
- The switch does not wait for the account. When saving fails, the page keeps the new
  language and shows no error. Quick changes are saved in order, so the last one stays.
- The page still follows the `locale` cookie. The account language is only for emails.
- `supabase/templates` holds the subject and body of each email. One template contains
  both languages and uses English when `locale` is missing or unknown.
- People can edit their own metadata, so the templates compare `locale` and never print it.
  They compare it as text, because a value of another type would make the template fail.
- Supabase sends the emails through Resend with custom SMTP. The app needs no Resend
  package or key.

## Known gaps

- The templates are copied to the Supabase dashboard by hand. `supabase/config.toml`
  only describes the image check. Do not run `supabase config push`, because it would
  also replace the other settings of the project.
- An account without a saved language gets emails in English until the person signs in
  again or uses the language switch. People who stay signed in are not updated before that.
- After a failed save, emails keep the previous language until the next switch.
- Tests check the structure of the templates. Only Supabase renders them, so check a real
  email after changing one.
