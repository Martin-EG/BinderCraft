-- Lets visitors report a shared binder and lets the operator block its link. This schema
-- is not part of the public API.
create schema moderation;

alter table public.binder_shares add column blocked_at timestamptz;
grant select (blocked_at) on public.binder_shares to authenticated;

-- The token lets the operator open the reported link. It is removed after the decision.
create table moderation.reports (
  id bigint generated always as identity primary key,
  binder_id uuid not null references public.binders (id) on delete cascade,
  reason text not null check (reason in ('rights', 'inappropriate', 'personal', 'other')),
  details text not null default '' check (char_length(details) <= 1000),
  token text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index reports_binder_id_idx on moderation.reports (binder_id);
alter table moderation.reports enable row level security;

create view moderation.open_reports with (security_invoker = true) as
select
  reports.binder_id,
  binders.name as binder_name,
  users.email as owner_email,
  reports.reason,
  reports.details,
  '/share#' || reports.token as link,
  reports.created_at
from moderation.reports
join public.binders on binders.id = reports.binder_id
join auth.users on users.id = binders.owner_id
where reports.resolved_at is null
order by reports.created_at;

create function moderation.dismiss_reports(target_binder_id uuid)
returns void
language sql
set search_path = ''
as $$
  update moderation.reports set resolved_at = now(), token = null
  where binder_id = target_binder_id and resolved_at is null
$$;

create function moderation.block_binder(target_binder_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  update public.binder_shares set blocked_at = now() where binder_id = target_binder_id;
  if not found then
    raise exception 'Shared binder not found';
  end if;
  perform moderation.dismiss_reports(target_binder_id);
end;
$$;

create function moderation.unblock_binder(target_binder_id uuid)
returns void
language sql
set search_path = ''
as $$
  update public.binder_shares set blocked_at = null where binder_id = target_binder_id
$$;

revoke execute on all functions in schema moderation from public, anon, authenticated;

create or replace function sharing.find_binder(token text)
returns table (binder_id uuid, owner_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  select binders.id, binders.owner_id
  from public.binder_shares
  join public.binders on binders.id = binder_shares.binder_id
  where binder_shares.token_hash = sha256(convert_to(token, 'UTF8'))
    and binder_shares.is_active
    and binder_shares.blocked_at is null
$$;

create or replace function public.share_binder(target_binder_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  token text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if not exists (
    select 1 from public.binders
    where id = target_binder_id and owner_id = (select auth.uid())
  ) then
    raise exception 'Binder not found' using errcode = '42501';
  end if;

  insert into public.binder_shares (binder_id, token_hash)
  values (target_binder_id, sha256(convert_to(token, 'UTF8')))
  on conflict (binder_id) do update
    set token_hash = excluded.token_hash, is_active = true, created_at = now()
    where binder_shares.blocked_at is null;
  if not found then
    raise exception 'Sharing is blocked' using errcode = 'PT403';
  end if;
  return token;
end;
$$;

-- Returns false when the link does not work.
create function public.report_shared_binder(token text, reason text, details text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_binder_id uuid;
begin
  select shared.binder_id into v_binder_id from sharing.find_binder(token) as shared;
  if v_binder_id is null then
    return false;
  end if;

  -- One link cannot fill the table: 20 open reports are enough to look at it.
  perform pg_advisory_xact_lock(hashtextextended(v_binder_id::text, 0));
  if (
    select count(*) >= 20 from moderation.reports
    where binder_id = v_binder_id and resolved_at is null
  ) then
    return true;
  end if;
  insert into moderation.reports (binder_id, reason, details, token)
  values (
    v_binder_id,
    report_shared_binder.reason,
    btrim(coalesce(report_shared_binder.details, '')),
    report_shared_binder.token
  );
  return true;
end;
$$;
revoke execute on function public.report_shared_binder(text, text, text)
  from public, authenticated;
grant execute on function public.report_shared_binder(text, text, text) to anon;
