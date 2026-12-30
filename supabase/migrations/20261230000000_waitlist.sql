-- Keeps the emails of people who want to join the beta. This schema is not part of the
-- public API, so only the operator can read it.
create schema waitlist;

create table waitlist.entries (
  email text primary key
    check (char_length(email) <= 254 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  locale text not null check (locale in ('en', 'es')),
  consent_version text not null check (char_length(consent_version) between 1 and 20),
  joined_at timestamptz not null default now()
);
alter table waitlist.entries enable row level security;

create table waitlist.activity (
  action text primary key check (action in ('join', 'leave')),
  window_start timestamptz not null default now(),
  request_count integer not null default 1
);
alter table waitlist.activity enable row level security;

-- Repeated emails count too, so the limit does not reveal who is on the list.
create function waitlist.count_request(requested_action text)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_count integer;
begin
  insert into waitlist.activity as activity (action) values (requested_action)
  on conflict (action) do update
    set request_count = case
          when activity.window_start <= now() - interval '1 minute' then 1
          else activity.request_count + 1
        end,
        window_start = case
          when activity.window_start <= now() - interval '1 minute' then now()
          else activity.window_start
        end
  returning request_count into v_count;
  if v_count > 300 then
    raise exception 'Too many requests' using errcode = 'PT429';
  end if;
end;
$$;

-- Returns nothing, so a repeated email looks the same as a new one.
create function public.join_waitlist(email text, locale text, consent_version text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform waitlist.count_request('join');
  insert into waitlist.entries (email, locale, consent_version)
  values (
    lower(btrim(join_waitlist.email)),
    join_waitlist.locale,
    join_waitlist.consent_version
  )
  on conflict do nothing;
end;
$$;

create function public.leave_waitlist(email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform waitlist.count_request('leave');
  delete from waitlist.entries
  where entries.email = lower(btrim(leave_waitlist.email));
end;
$$;

revoke execute on all functions in schema waitlist from public, anon, authenticated;
revoke execute on function public.join_waitlist(text, text, text)
  from public, authenticated;
revoke execute on function public.leave_waitlist(text) from public, authenticated;
grant execute on function public.join_waitlist(text, text, text) to anon;
grant execute on function public.leave_waitlist(text) to anon;
