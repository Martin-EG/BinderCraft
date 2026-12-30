# 0048: Request limits for each address

- Status: accepted
- Date: 2026-12-30

## Context

The database limits how often one link is opened. Nothing limited one address that asks
for many links, unknown tokens or shared pictures, which pass through the host. The waitlist
had one count for the whole site, which one person could use up.

## Decisions

- The proxy of the application counts requests to the shared view, its pictures and the
  waitlist for each address, and answers 429 before any other work.
- One address can open 60 shared views and 1,200 shared pictures in a minute. The view
  limit is below the 120 views of one link.
- One address can join or leave the waitlist 10 times in a minute, out of the 300 requests
  that the database takes for the whole site.
- The counts stay in memory, for at most 10,000 addresses and kinds of request. Nothing is
  written to the database or to logs, and no service or secret is added.
- Without an address from the host, requests are not limited. One shared count would block
  everyone together.
- A rule in the firewall of the host is optional. `docs/HOSTING.md` shows it.

## Known gaps

- Each running copy counts on its own, so the limit is approximate.
- People behind one network share its limit.
- One visitor with many addresses, as IPv6 allows, avoids the limit.
- Calls that go to Supabase directly do not pass the application.
- Reports of shared binders are not limited for each address.
- The shared page does not say which limit was reached. A refused picture stays empty
  until the page is loaded again.
