-- A spreadsheet runs text that starts like a formula, and mail programs split a list at
-- these characters. Emails stored before this change are not checked.
alter table waitlist.entries
  add constraint entries_email_safe
    check (email !~ '^[=+-]' and email !~ '[][\\(),:;<>"]')
    not valid;

-- Anyone can call this function, so a full list stops here and not in the shared database.
-- The check comes before the insert, so a full list does not reveal who is on it.
create or replace function public.join_waitlist(
  email text, locale text, consent_version text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform waitlist.count_request('join');
  if (select count(*) from waitlist.entries) >= 50000 then
    raise exception 'Waitlist is full' using errcode = 'PT429';
  end if;
  insert into waitlist.entries (email, locale, consent_version)
  values (
    lower(btrim(join_waitlist.email)),
    join_waitlist.locale,
    join_waitlist.consent_version
  )
  on conflict do nothing;
end;
$$;
