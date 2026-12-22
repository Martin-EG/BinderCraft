create table public.face_designs (
  -- Not a foreign key: undoing a leaf removal must bring its design back.
  page_face_id uuid primary key,
  binder_id uuid not null references public.binders (id) on delete cascade,
  asset_id uuid not null unique,
  pixel_width integer not null check (pixel_width > 0),
  pixel_height integer not null check (pixel_height > 0),
  region jsonb not null check (jsonb_typeof(region) = 'array'),
  gap_mode text not null check (gap_mode in ('continuous', 'compensated')),
  zoom smallint not null check (zoom between 100 and 400),
  horizontal smallint not null check (horizontal between 0 and 100),
  vertical smallint not null check (vertical between 0 and 100),
  revision integer not null check (revision > 0),
  content_hash text not null,
  updated_at timestamptz not null default now(),
  check (pixel_width::bigint * pixel_height <= 60000000)
);
create index face_designs_binder_id_idx on public.face_designs (binder_id);

alter table public.face_designs enable row level security;
revoke all on public.face_designs from anon, authenticated;
grant select, delete on public.face_designs to authenticated;

create policy "Owners read designs" on public.face_designs
  for select to authenticated using (
    exists (
      select 1 from public.binders
      where binders.id = face_designs.binder_id
        and binders.owner_id = (select auth.uid())
    )
  );

create policy "Owners delete designs" on public.face_designs
  for delete to authenticated using (
    exists (
      select 1 from public.binders
      where binders.id = face_designs.binder_id
        and binders.owner_id = (select auth.uid())
    )
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'artwork', 'artwork', false, 31457280,
  array['image/jpeg', 'image/png', 'image/webp']
);

create policy "Owners read artwork" on storage.objects
  for select to authenticated using (
    bucket_id = 'artwork'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Owners add artwork" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'artwork'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/(original|preview)$'
  );

create policy "Owners delete artwork" on storage.objects
  for delete to authenticated using (
    bucket_id = 'artwork'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create function public.save_face_design(design jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid := auth.uid();
  v_face uuid := (design ->> 'faceId')::uuid;
  v_asset uuid := (design ->> 'assetId')::uuid;
  v_expected integer := (design ->> 'revision')::integer;
  v_hash text := md5(design::text);
  v_binder uuid;
  v_rows integer;
  v_columns integer;
  v_pockets integer;
  v_valid_pockets integer;
  v_revision integer;
begin
  if v_owner is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  select binders.id, template.row_count, template.column_count
  into v_binder, v_rows, v_columns
  from public.page_faces
  join public.binder_leaves on binder_leaves.id = page_faces.leaf_id
  join public.binders on binders.id = binder_leaves.binder_id
  join public.binder_template_versions as template
    on template.key = binders.template_key and template.version = binders.template_version
  where page_faces.id = v_face and binders.owner_id = v_owner;
  if not found then
    raise exception 'Unknown page' using errcode = '22023';
  end if;

  v_pockets := jsonb_array_length(design -> 'region');
  select count(distinct (pocket.row_index, pocket.column_index)) into v_valid_pockets
  from (
    select (value ->> 'row')::integer as row_index, (value ->> 'column')::integer as column_index
    from jsonb_array_elements(design -> 'region')
  ) as pocket
  where pocket.row_index between 0 and v_rows - 1
    and pocket.column_index between 0 and v_columns - 1;
  if v_pockets is null or v_pockets = 0 or v_pockets <> v_valid_pockets then
    raise exception 'Invalid region' using errcode = '22023';
  end if;

  if (
    select count(*) from storage.objects
    where bucket_id = 'artwork'
      and name in (
        v_owner || '/' || v_asset || '/original',
        v_owner || '/' || v_asset || '/preview'
      )
  ) <> 2 then
    raise exception 'Artwork is not uploaded' using errcode = '22023';
  end if;

  if v_expected > 0
    and not exists (select 1 from public.face_designs where page_face_id = v_face) then
    raise exception 'Revision conflict' using errcode = 'PT409';
  end if;

  insert into public.face_designs as saved
    (page_face_id, binder_id, asset_id, pixel_width, pixel_height, region, gap_mode,
     zoom, horizontal, vertical, revision, content_hash)
  values
    (v_face, v_binder, v_asset, (design ->> 'width')::integer,
     (design ->> 'height')::integer, design -> 'region', design ->> 'gapMode',
     (design ->> 'zoom')::smallint, (design ->> 'horizontal')::smallint,
     (design ->> 'vertical')::smallint, v_expected + 1, v_hash)
  on conflict (page_face_id) do update
  set asset_id = excluded.asset_id,
      pixel_width = excluded.pixel_width,
      pixel_height = excluded.pixel_height,
      region = excluded.region,
      gap_mode = excluded.gap_mode,
      zoom = excluded.zoom,
      horizontal = excluded.horizontal,
      vertical = excluded.vertical,
      revision = excluded.revision,
      content_hash = excluded.content_hash,
      updated_at = now()
  where saved.binder_id = excluded.binder_id
    and (
      saved.revision = v_expected
      or (saved.revision = v_expected + 1 and saved.content_hash = v_hash)
    )
  returning revision into v_revision;
  if v_revision is null then
    raise exception 'Revision conflict' using errcode = 'PT409';
  end if;
  return v_revision;
end;
$$;

revoke execute on function public.save_face_design(jsonb) from public, anon;
grant execute on function public.save_face_design(jsonb) to authenticated;
