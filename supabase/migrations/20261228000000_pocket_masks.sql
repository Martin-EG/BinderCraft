-- A layer can show in some pockets only. Layers from older clients have no pocket list.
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
  v_layers jsonb := nullif(design -> 'layers', 'null');
  v_files text[];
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

  if v_layers is null then
    v_files := array[
      v_owner || '/' || v_asset || '/original',
      v_owner || '/' || v_asset || '/preview'
    ];
  else
    if jsonb_typeof(v_layers) <> 'array' then
      raise exception 'Invalid layers' using errcode = '22023';
    end if;
    if jsonb_array_length(v_layers) not between 1 and 8
      or jsonb_array_length(v_layers) <> (
        select count(distinct value ->> 'id') from jsonb_array_elements(v_layers)
      )
      or exists (
        select 1
        from jsonb_to_recordset(v_layers) as layer (
          id uuid, kind text, "assetId" uuid, name text, width integer, height integer,
          x numeric, y numeric, scale numeric, rotation numeric, opacity numeric,
          "isVisible" boolean, "isLocked" boolean,
          color text, content text, font text, align text, "isBold" boolean,
          mask text, "maskX" numeric, "maskY" numeric, "maskZoom" numeric,
          pockets jsonb
        )
        where num_nulls(
            id, kind, name, x, y, scale, rotation, opacity, "isVisible", "isLocked"
          ) > 0
          or kind not in ('image', 'text', 'fill')
          or char_length(name) > 120
          or kind = 'image' and (
            num_nulls("assetId", width, height) > 0
            or width < 1
            or height < 1
            or width::bigint * height > 60000000
          )
          or mask not in (
            'none', 'rounded', 'square', 'circle', 'hexagon', 'diamond', 'star', 'heart'
          )
          or "maskX" not between 0 and 100
          or "maskY" not between 0 and 100
          or "maskZoom" not between 100 and 400
          or num_nulls(mask, "maskX", "maskY", "maskZoom") not in (0, 4)
          or kind <> 'image' and mask is not null
          or case
            when pockets is null then false
            when jsonb_typeof(pockets) <> 'array' then true
            else jsonb_array_length(pockets) not between 1 and v_rows * v_columns
              or exists (
                select 1
                from jsonb_array_elements(pockets) as pocket
                where num_nulls(pocket ->> 'row', pocket ->> 'column') > 0
                  or (pocket ->> 'row')::integer not between 0 and v_rows - 1
                  or (pocket ->> 'column')::integer not between 0 and v_columns - 1
              )
          end
          or kind <> 'image' and (color is null or color !~ '^#[0-9a-f]{6}$')
          or kind = 'text' and (
            num_nulls(content, font, align, "isBold") > 0
            or char_length(content) > 200
            or font not in (
              'bricolage', 'figtree', 'caveat', 'cinzel', 'fredoka', 'orbitron', 'oswald',
              'pixelify', 'playfair'
            )
            or align not in ('center', 'left', 'right')
          )
          or x not between -10000 and 10000
          or y not between -10000 and 10000
          or scale not between 10 and 400
          or rotation not between -180 and 180
          or opacity not between 0 and 100
      ) then
      raise exception 'Invalid layers' using errcode = '22023';
    end if;
    -- The design asset of a layered design is a flattened preview without an original.
    v_files := array[v_owner || '/' || v_asset || '/preview'] || array(
      select distinct v_owner || '/' || (value ->> 'assetId')::uuid || '/original'
      from jsonb_array_elements(v_layers)
      where value ->> 'kind' = 'image'
    );
  end if;
  if (
    select count(*) from storage.objects
    where bucket_id = 'artwork' and name = any (v_files)
  ) <> cardinality(v_files) then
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
     zoom, horizontal, vertical, layers, revision, content_hash)
  values
    (v_id, v_face, v_binder, v_asset, (design ->> 'width')::integer,
     (design ->> 'height')::integer, design -> 'region', design ->> 'gapMode',
     (design ->> 'zoom')::smallint, (design ->> 'horizontal')::smallint,
     (design ->> 'vertical')::smallint, v_layers, v_expected + 1, v_hash)
  on conflict (id) do update
  set asset_id = excluded.asset_id,
      pixel_width = excluded.pixel_width,
      pixel_height = excluded.pixel_height,
      region = excluded.region,
      gap_mode = excluded.gap_mode,
      zoom = excluded.zoom,
      horizontal = excluded.horizontal,
      vertical = excluded.vertical,
      layers = excluded.layers,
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
