alter table public.face_designs
  add column id uuid,
  add column created_at timestamptz not null default now();
update public.face_designs set id = page_face_id, created_at = updated_at;
alter table public.face_designs
  alter column id set not null,
  drop constraint face_designs_pkey,
  add primary key (id);
create index face_designs_page_face_id_idx on public.face_designs (page_face_id);

create or replace function public.save_face_design(design jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid := auth.uid();
  -- Clients from before this migration send no id and own one design per page.
  v_id uuid := coalesce(design ->> 'id', design ->> 'faceId')::uuid;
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
  where page_faces.id = v_face and binders.owner_id = v_owner
  for update of binders;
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
    and not exists (select 1 from public.face_designs where id = v_id) then
    raise exception 'Revision conflict' using errcode = 'PT409';
  end if;

  if exists (
    select 1
    from public.face_designs as other
    cross join lateral jsonb_array_elements(other.region) as used
    join jsonb_array_elements(design -> 'region') as wanted
      on (used.value ->> 'row')::integer = (wanted.value ->> 'row')::integer
      and (used.value ->> 'column')::integer = (wanted.value ->> 'column')::integer
    where other.page_face_id = v_face and other.id <> v_id
  ) then
    raise exception 'Pocket already has artwork' using errcode = 'PT409';
  end if;

  insert into public.face_designs as saved
    (id, page_face_id, binder_id, asset_id, pixel_width, pixel_height, region, gap_mode,
     zoom, horizontal, vertical, revision, content_hash)
  values
    (v_id, v_face, v_binder, v_asset, (design ->> 'width')::integer,
     (design ->> 'height')::integer, design -> 'region', design ->> 'gapMode',
     (design ->> 'zoom')::smallint, (design ->> 'horizontal')::smallint,
     (design ->> 'vertical')::smallint, v_expected + 1, v_hash)
  on conflict (id) do update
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
    and saved.page_face_id = excluded.page_face_id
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
