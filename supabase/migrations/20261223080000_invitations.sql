create table public.inviters (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.inviters enable row level security;
revoke all on public.inviters from anon, authenticated;
grant select on public.inviters to authenticated;
create policy "People see whether they can invite" on public.inviters
  for select to authenticated using (user_id = (select auth.uid()));

-- Accounts that exist before invitations were introduced can invite others.
insert into public.inviters (user_id) select id from auth.users;

create table public.invitations (
  code text primary key
    default upper(left(replace(gen_random_uuid()::text, '-', ''), 12))
    check (code ~ '^[0-9A-F]{12}$'),
  created_by uuid default auth.uid() references auth.users (id) on delete cascade,
  use_count integer not null default 0,
  max_uses integer not null default 10 check (max_uses between 1 and 100),
  created_at timestamptz not null default now(),
  check (use_count between 0 and max_uses)
);
create index invitations_created_by on public.invitations (created_by);
alter table public.invitations enable row level security;
revoke all on public.invitations from anon, authenticated;
grant select, delete on public.invitations to authenticated;
create policy "Inviters read their invitations" on public.invitations
  for select to authenticated using (created_by = (select auth.uid()));
create policy "Inviters delete their invitations" on public.invitations
  for delete to authenticated using (created_by = (select auth.uid()));

create function public.create_invitation()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_code text;
begin
  if not exists (
    select 1 from public.inviters where user_id = (select auth.uid())
  ) then
    raise exception 'Not allowed to invite' using errcode = '42501';
  end if;
  insert into public.invitations default values returning code into new_code;
  return new_code;
end;
$$;
revoke execute on function public.create_invitation() from public, anon;
grant execute on function public.create_invitation() to authenticated;

create function public.is_invitation_open(invitation_code text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.invitations
    where code = invitation_code and use_count < max_uses
  )
$$;
revoke execute on function public.is_invitation_open(text) from public;
grant execute on function public.is_invitation_open(text) to anon, authenticated;

-- Runs for every new account, so calling the sign-up API directly needs a code too.
create function public.use_invitation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.invitations set use_count = use_count + 1
  where code = new.raw_user_meta_data ->> 'invitation_code' and use_count < max_uses;
  if not found then
    raise exception 'A valid invitation code is required' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke execute on function public.use_invitation() from public, anon, authenticated;

create trigger use_invitation
  after insert on auth.users
  for each row execute function public.use_invitation();
