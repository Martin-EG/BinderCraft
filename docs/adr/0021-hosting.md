# 0021: Hosting and browser protections

- Status: accepted
- Date: 2026-12-22

## Context

Share links only help other people when the application is online. A public address
also needs protections that a local copy did not.

## Decisions

- The application stays independent of the host. `docs/HOSTING.md` describes Vercel, and
  no host-specific code is needed.
- Every page has a content security policy with a new nonce. Only marked scripts run,
  and the page can only contact the Supabase project and TCGdex. A new outside service
  must be added in `createContentPolicy`.
- Next.js can only mark scripts of pages rendered for each request, so the layout reads
  the nonce and no page is prerendered. Pages load their data in the browser, so little
  is lost.
- Inline styles stay allowed because styled-components and element positions need them.
- Other headers stop framing, content guessing and referrers to other sites, and require
  HTTPS after the first visit.
- A production build fails when the Supabase settings are missing, because they are
  fixed at build time.
- Browser tests fail when the policy blocks anything on a signed-in page.
- Unexpected errors and unknown addresses have their own pages.

## Known gaps

- There is no error monitoring or request limit.
- An error in the root layout still shows the default page of Next.js.
- The policy does not report blocked content.
