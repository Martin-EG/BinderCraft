-- Limits what one account can store and how often it can write. This schema is not part
-- of the public API.
create schema limits;
grant usage on schema limits to authenticated;

-- The row without an account applies to everyone who has no row of their own.
create table limits.allowances (
  user_id uuid unique nulls not distinct references auth.users (id) on delete cascade,
  storage_bytes bigint not null default 250000000 check (storage_bytes >= 0),
  binders integer not null default 50 check (binders >= 0),
  cards integer not null default 5000 check (cards >= 0),
  designs integer not null default 2000 check (designs >= 0),
  changes_per_minute integer not null default 600 check (changes_per_minute > 0),
  views_per_minute integer not null default 120 check (views_per_minute > 0)
);
insert into limits.allowances default values;

create table limits.account_activity (
  user_id uuid primary key references auth.users (id) on delete cascade,
  window_start timestamptz not null default now(),
  change_count integer not null default 1
);

create table limits.share_activity (
  binder_id uuid primary key references public.binders (id) on delete cascade,
  window_start timestamptz not null default now(),
  view_count integer not null default 1
);

alter table limits.allowances enable row level security;
alter table limits.account_activity enable row level security;
alter table limits.share_activity enable row level security;

create function limits.get_allowance(target_user_id uuid)
returns limits.allowances
language sql
stable
security definer
set search_path = ''
as $$
  select * from limits.allowances
  where user_id = target_user_id or user_id is null
  order by user_id nulls last
  limit 1
$$;

-- Every file counts as at least 10 KB, so many tiny files reach the limit too.
create function limits.get_storage_bytes(target_user_id uuid)
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    sum(greatest(coalesce((metadata ->> 'size')::bigint, 0), 10000)), 0
  )::bigint
  from storage.objects
  where bucket_id = 'artwork' and name like target_user_id::text || '/%'
$$;

create function limits.has_storage_space()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select limits.get_storage_bytes(auth.uid())
    < (limits.get_allowance(auth.uid())).storage_bytes
$$;

create function limits.check_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_allowance limits.allowances;
  v_count bigint;
  v_limit integer;
begin
  -- A save of an existing record also runs this trigger, but adds nothing.
  if v_user_id is null or not exists (select 1 from added) then
    return null;
  end if;
  perform pg_advisory_xact_lock(hashtextextended(v_user_id::text, 0));
  v_allowance := limits.get_allowance(v_user_id);

  case tg_table_name
    when 'binders' then
      v_limit := v_allowance.binders;
      select count(*) into v_count from public.binders where owner_id = v_user_id;
    when 'user_cards' then
      v_limit := v_allowance.cards;
      select count(*) into v_count from public.user_cards where owner_id = v_user_id;
    when 'face_designs' then
      v_limit := v_allowance.designs;
      select count(*) into v_count
      from public.face_designs
      join public.binders on binders.id = face_designs.binder_id
      where binders.owner_id = v_user_id;
  end case;
  if v_count > v_limit then
    raise exception 'Account limit reached' using errcode = 'PT413';
  end if;
  return null;
end;
$$;

create function limits.count_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_count integer;
begin
  if v_user_id is null then
    return null;
  end if;
  -- Both triggers take this lock first, so two saves cannot wait for each other.
  perform pg_advisory_xact_lock(hashtextextended(v_user_id::text, 0));

  insert into limits.account_activity as activity (user_id) values (v_user_id)
  on conflict (user_id) do update
    set change_count = case
          when activity.window_start <= now() - interval '1 minute' then 1
          else activity.change_count + 1
        end,
        window_start = case
          when activity.window_start <= now() - interval '1 minute' then now()
          else activity.window_start
        end
  returning change_count into v_count;
  if v_count > (limits.get_allowance(v_user_id)).changes_per_minute then
    raise exception 'Too many changes' using errcode = 'PT429';
  end if;
  return null;
end;
$$;

create trigger check_count after insert on public.binders
  referencing new table as added
  for each statement execute function limits.check_count();
create trigger check_count after insert on public.user_cards
  referencing new table as added
  for each statement execute function limits.check_count();
create trigger check_count after insert on public.face_designs
  referencing new table as added
  for each statement execute function limits.check_count();

create trigger count_change after insert or update on public.binders
  for each statement execute function limits.count_change();
create trigger count_change after insert or update on public.user_cards
  for each statement execute function limits.count_change();
create trigger count_change after insert or update on public.face_designs
  for each statement execute function limits.count_change();
create trigger count_change after insert or update on public.binder_shares
  for each statement execute function limits.count_change();

alter policy "Owners add artwork" on storage.objects
  with check (
    bucket_id = 'artwork'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/(original|preview)$'
    and (select limits.has_storage_space())
  );

-- Later changes to the content of a shared binder belong in sharing.read_binder.
alter function public.get_shared_binder(text) rename to read_binder;
alter function public.read_binder(text) set schema sharing;
revoke execute on function sharing.read_binder(text) from public, anon, authenticated;

create function public.get_shared_binder(token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_binder_id uuid;
  v_owner_id uuid;
  v_count integer;
begin
  select shared.binder_id, shared.owner_id into v_binder_id, v_owner_id
  from sharing.find_binder(token) as shared;
  if v_binder_id is null then
    return null;
  end if;

  insert into limits.share_activity as activity (binder_id) values (v_binder_id)
  on conflict (binder_id) do update
    set view_count = case
          when activity.window_start <= now() - interval '1 minute' then 1
          else activity.view_count + 1
        end,
        window_start = case
          when activity.window_start <= now() - interval '1 minute' then now()
          else activity.window_start
        end
  returning view_count into v_count;
  if v_count > (limits.get_allowance(v_owner_id)).views_per_minute then
    raise exception 'Too many views' using errcode = 'PT429';
  end if;
  return sharing.read_binder(token);
end;
$$;
revoke execute on function public.get_shared_binder(text) from public, authenticated;
grant execute on function public.get_shared_binder(text) to anon;

create function public.get_account_usage()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'binders', jsonb_build_object(
      'limit', allowance.binders,
      'used', (select count(*) from public.binders where owner_id = auth.uid())
    ),
    'cards', jsonb_build_object(
      'limit', allowance.cards,
      'used', (select count(*) from public.user_cards where owner_id = auth.uid())
    ),
    'storageBytes', jsonb_build_object(
      'limit', allowance.storage_bytes,
      'used', limits.get_storage_bytes(auth.uid())
    )
  )
  from limits.get_allowance(auth.uid()) as allowance
$$;
revoke execute on function public.get_account_usage() from public, anon;
grant execute on function public.get_account_usage() to authenticated;

revoke execute on all functions in schema limits from public, anon, authenticated;
grant execute on function limits.has_storage_space() to authenticated;
