create table public.binder_template_versions (
  key text not null,
  version integer not null check (version > 0),
  row_count smallint not null check (row_count > 0),
  column_count smallint not null check (column_count > 0),
  max_leaves smallint not null check (max_leaves > 0),
  primary key (key, version)
);

insert into public.binder_template_versions
  (key, version, row_count, column_count, max_leaves)
values
  ('standard-9', 1, 3, 3, 20),
  ('compact-6', 1, 2, 3, 20),
  ('compact-4', 1, 2, 2, 20);

create table public.user_cards (
  id uuid primary key,
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 80),
  set_name text not null check (char_length(set_name) <= 80),
  collector_number text not null check (char_length(collector_number) <= 20),
  created_at timestamptz not null default now()
);
create index user_cards_owner_id_idx on public.user_cards (owner_id, created_at desc);

create table public.binders (
  id uuid primary key,
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  template_key text not null,
  template_version integer not null,
  cover_color text not null
    check (cover_color in ('cobalt', 'crimson', 'forest', 'graphite', 'violet')),
  revision integer not null check (revision > 0),
  content_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (template_key, template_version)
    references public.binder_template_versions (key, version)
);
create index binders_owner_id_idx on public.binders (owner_id);

create table public.binder_leaves (
  id uuid primary key,
  binder_id uuid not null references public.binders (id) on delete cascade,
  sort_order smallint not null check (sort_order >= 0),
  unique (binder_id, sort_order) deferrable initially deferred
);

create table public.page_faces (
  id uuid primary key,
  leaf_id uuid not null references public.binder_leaves (id) on delete cascade,
  side text not null check (side in ('front', 'back')),
  unique (leaf_id, side)
);

create table public.pocket_placements (
  id uuid primary key,
  page_face_id uuid not null references public.page_faces (id) on delete cascade,
  row_index smallint not null check (row_index >= 0),
  column_index smallint not null check (column_index >= 0),
  user_card_id uuid references public.user_cards (id)
    deferrable initially deferred,
  sample_card_key text check (sample_card_key ~ '^sample-[1-9][0-9]?$'),
  unique (page_face_id, row_index, column_index),
  check (num_nonnulls(user_card_id, sample_card_key) = 1)
);
create index pocket_placements_user_card_id_idx on public.pocket_placements (user_card_id);

alter table public.binder_template_versions enable row level security;
alter table public.user_cards enable row level security;
alter table public.binders enable row level security;
alter table public.binder_leaves enable row level security;
alter table public.page_faces enable row level security;
alter table public.pocket_placements enable row level security;

revoke all on
  public.binder_template_versions,
  public.user_cards,
  public.binders,
  public.binder_leaves,
  public.page_faces,
  public.pocket_placements
from anon, authenticated;

grant select on
  public.binder_template_versions,
  public.user_cards,
  public.binders,
  public.binder_leaves,
  public.page_faces,
  public.pocket_placements
to authenticated;
grant insert (id, name, set_name, collector_number) on public.user_cards to authenticated;
grant delete on public.binders to authenticated;

create policy "Templates are readable" on public.binder_template_versions
  for select to authenticated using (true);

create policy "Owners read cards" on public.user_cards
  for select to authenticated using (owner_id = (select auth.uid()));
create policy "Owners add cards" on public.user_cards
  for insert to authenticated with check (owner_id = (select auth.uid()));

create policy "Owners read binders" on public.binders
  for select to authenticated using (owner_id = (select auth.uid()));
create policy "Owners delete binders" on public.binders
  for delete to authenticated using (owner_id = (select auth.uid()));

create policy "Owners read leaves" on public.binder_leaves
  for select to authenticated using (
    exists (
      select 1 from public.binders
      where binders.id = binder_leaves.binder_id
        and binders.owner_id = (select auth.uid())
    )
  );

create policy "Owners read faces" on public.page_faces
  for select to authenticated using (
    exists (
      select 1 from public.binder_leaves
      join public.binders on binders.id = binder_leaves.binder_id
      where binder_leaves.id = page_faces.leaf_id
        and binders.owner_id = (select auth.uid())
    )
  );

create policy "Owners read placements" on public.pocket_placements
  for select to authenticated using (
    exists (
      select 1 from public.page_faces
      join public.binder_leaves on binder_leaves.id = page_faces.leaf_id
      join public.binders on binders.id = binder_leaves.binder_id
      where page_faces.id = pocket_placements.page_face_id
        and binders.owner_id = (select auth.uid())
    )
  );

-- Clients cannot write binder tables directly, so every save passes these checks.
create function public.save_binder(document jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid := auth.uid();
  v_id uuid := (document ->> 'id')::uuid;
  v_expected integer := (document ->> 'revision')::integer;
  v_hash text := md5(document::text);
  v_binder public.binders;
  v_template public.binder_template_versions;
  v_leaf_count integer := jsonb_array_length(document -> 'leaves');
begin
  if v_owner is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  select * into v_template from public.binder_template_versions
  where key = document ->> 'templateKey'
    and version = (document ->> 'templateVersion')::integer;
  if not found then
    raise exception 'Unknown template' using errcode = '22023';
  end if;
  if v_leaf_count is null or v_leaf_count not between 1 and v_template.max_leaves then
    raise exception 'Invalid leaf count' using errcode = '22023';
  end if;

  if v_expected = 0 then
    insert into public.binders
      (id, owner_id, name, template_key, template_version, cover_color, revision, content_hash)
    values
      (v_id, v_owner, document ->> 'name', v_template.key, v_template.version,
       document ->> 'coverColor', 1, v_hash)
    on conflict (id) do nothing;
    if not found then
      select * into v_binder from public.binders where id = v_id and owner_id = v_owner;
      if v_binder.revision = 1 and v_binder.content_hash = v_hash then
        return 1;
      end if;
      raise exception 'Revision conflict' using errcode = 'PT409';
    end if;
  else
    select * into v_binder from public.binders
    where id = v_id and owner_id = v_owner
    for update;
    -- A retry after a lost response must not look like an edit from another tab.
    if v_binder.revision = v_expected + 1 and v_binder.content_hash = v_hash then
      return v_binder.revision;
    end if;
    if v_binder.revision is distinct from v_expected then
      raise exception 'Revision conflict' using errcode = 'PT409';
    end if;
    if (v_binder.template_key, v_binder.template_version)
      is distinct from (v_template.key, v_template.version) then
      raise exception 'Template cannot change' using errcode = '22023';
    end if;
    update public.binders
    set name = document ->> 'name',
        cover_color = document ->> 'coverColor',
        revision = v_expected + 1,
        content_hash = v_hash,
        updated_at = now()
    where id = v_id;
  end if;

  delete from public.pocket_placements
  using public.page_faces, public.binder_leaves
  where page_faces.id = pocket_placements.page_face_id
    and binder_leaves.id = page_faces.leaf_id
    and binder_leaves.binder_id = v_id;

  delete from public.binder_leaves
  where binder_id = v_id
    and id not in (
      select (leaf ->> 'id')::uuid from jsonb_array_elements(document -> 'leaves') as leaf
    );

  insert into public.binder_leaves (id, binder_id, sort_order)
  select (leaf ->> 'id')::uuid, v_id, position - 1
  from jsonb_array_elements(document -> 'leaves') with ordinality as leaves (leaf, position)
  on conflict (id) do update set sort_order = excluded.sort_order
  where binder_leaves.binder_id = v_id;

  insert into public.page_faces (id, leaf_id, side)
  select (leaf -> face_side ->> 'id')::uuid, (leaf ->> 'id')::uuid, face_side
  from jsonb_array_elements(document -> 'leaves') as leaf
  cross join unnest(array['front', 'back']) as sides (face_side)
  on conflict (id) do nothing;

  if (
    select count(*)
    from jsonb_array_elements(document -> 'leaves') as leaf
    cross join unnest(array['front', 'back']) as sides (face_side)
    join public.page_faces
      on page_faces.id = (leaf -> face_side ->> 'id')::uuid
      and page_faces.leaf_id = (leaf ->> 'id')::uuid
      and page_faces.side = face_side
    join public.binder_leaves
      on binder_leaves.id = page_faces.leaf_id and binder_leaves.binder_id = v_id
  ) <> v_leaf_count * 2 then
    raise exception 'Invalid leaf or face identity' using errcode = '22023';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(document -> 'leaves') as leaf
    cross join unnest(array['front', 'back']) as sides (face_side)
    cross join jsonb_array_elements(leaf -> face_side -> 'placements') as placement
    where (placement #>> '{position,row}')::integer not between 0 and v_template.row_count - 1
      or (placement #>> '{position,column}')::integer
        not between 0 and v_template.column_count - 1
      or (
        placement ->> 'cardId' not like 'sample-%'
        and not exists (
          select 1 from public.user_cards
          where user_cards.id::text = placement ->> 'cardId'
            and user_cards.owner_id = v_owner
        )
      )
  ) then
    raise exception 'Invalid pocket or card' using errcode = '22023';
  end if;

  insert into public.pocket_placements
    (id, page_face_id, row_index, column_index, user_card_id, sample_card_key)
  select
    (placement ->> 'id')::uuid,
    (leaf -> face_side ->> 'id')::uuid,
    (placement #>> '{position,row}')::smallint,
    (placement #>> '{position,column}')::smallint,
    case when placement ->> 'cardId' not like 'sample-%'
      then (placement ->> 'cardId')::uuid end,
    case when placement ->> 'cardId' like 'sample-%' then placement ->> 'cardId' end
  from jsonb_array_elements(document -> 'leaves') as leaf
  cross join unnest(array['front', 'back']) as sides (face_side)
  cross join jsonb_array_elements(leaf -> face_side -> 'placements') as placement;

  return v_expected + 1;
end;
$$;

revoke execute on function public.save_binder(jsonb) from public, anon;
grant execute on function public.save_binder(jsonb) to authenticated;
