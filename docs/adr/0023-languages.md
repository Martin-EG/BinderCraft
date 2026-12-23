# 0023: English and Spanish

- Status: accepted
- Date: 2026-12-22

## Decisions

- Texts live in `apps/web/src/i18n/en.ts` and `es.ts`. The Spanish file has the type of
  the English one, so a missing text fails the type check. A test compares both.
- Spanish is neutral Latin American and uses "tú".
- Components read texts with `useMessages`. Functions outside React receive `messages` as
  their first argument. Nothing reads a global language, because the server renders pages
  for different people at the same time.
- The first visit follows the browser language, with English as the fallback. The switch
  in the header stores the choice in a `locale` cookie, so the server renders the right
  language from the start. Switching does not reload the page or lose unsaved work.
- The language of catalog cards stays a separate choice.
- The names of downloaded files stay in English.
- Extended art prompts stay in English, and the Spanish screen says so. The people who
  use them can still describe the scene in Spanish.

## Known gaps

- Emails come from Supabase and use the templates set there, which are in English.
- The language belongs to the browser, not to the account.
- Names that people already saved, such as a layer called "Image", are not translated.
