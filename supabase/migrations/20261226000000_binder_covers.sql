alter table public.binders
  drop constraint binders_cover_color_check,
  add constraint binders_cover_color_check check (
    cover_color in (
      'cobalt', 'crimson', 'forest', 'gold', 'graphite',
      'ivory', 'onyx', 'rose', 'teal', 'violet'
    )
  ),
  add column cover_card_id text,
  add column has_cover_title boolean not null default true;

create or replace function public.save_binder(document jsonb)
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
  v_cover_card_id text := document ->> 'coverCardId';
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
      (id, owner_id, name, template_key, template_version, cover_color, has_cover_title,
       revision, content_hash)
    values
      (v_id, v_owner, document ->> 'name', v_template.key, v_template.version,
       document ->> 'coverColor', coalesce((document ->> 'hasCoverTitle')::boolean, true),
       1, v_hash)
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
    -- A tab opened before covers could change must not clear the cover.
    if not document ? 'coverCardId' then
      v_cover_card_id := v_binder.cover_card_id;
    end if;
    update public.binders
    set name = document ->> 'name',
        cover_color = document ->> 'coverColor',
        has_cover_title =
          coalesce((document ->> 'hasCoverTitle')::boolean, has_cover_title),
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

  -- Only a card placed in the binder can be on its cover, so a link shows nothing else.
  update public.binders
  set cover_card_id = (
    select v_cover_card_id
    where exists (
      select 1 from public.pocket_placements
      join public.page_faces on page_faces.id = pocket_placements.page_face_id
      join public.binder_leaves on binder_leaves.id = page_faces.leaf_id
      where binder_leaves.binder_id = v_id
        and v_cover_card_id in (user_card_id::text, sample_card_key)
    )
  )
  where id = v_id;

  return v_expected + 1;
end;
$$;

create or replace function public.get_shared_binder(token text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'binder', jsonb_build_object(
      'id', binders.id,
      'name', binders.name,
      'revision', binders.revision,
      'templateKey', binders.template_key,
      'templateVersion', binders.template_version,
      'coverCardId', binders.cover_card_id,
      'coverColor', binders.cover_color,
      'hasCoverTitle', binders.has_cover_title,
      'leaves', (
        select jsonb_agg(jsonb_build_object(
          'id', binder_leaves.id,
          'sortOrder', binder_leaves.sort_order,
          'faces', (
            select jsonb_agg(jsonb_build_object(
              'id', page_faces.id,
              'side', page_faces.side,
              'placements', (
                select coalesce(jsonb_agg(jsonb_build_object(
                  'id', pocket_placements.id,
                  'row', pocket_placements.row_index,
                  'column', pocket_placements.column_index,
                  'userCardId', pocket_placements.user_card_id,
                  'sampleCardKey', pocket_placements.sample_card_key
                )), '[]')
                from public.pocket_placements
                where pocket_placements.page_face_id = page_faces.id
              )
            ))
            from public.page_faces
            where page_faces.leaf_id = binder_leaves.id
          )
        ))
        from public.binder_leaves
        where binder_leaves.binder_id = binders.id
      )
    ),
    'cards', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', user_cards.id,
        'name', user_cards.name,
        'setName', user_cards.set_name,
        'collectorNumber', user_cards.collector_number,
        'game', user_cards.game,
        'catalogProvider', user_cards.catalog_provider,
        'catalogCardId', user_cards.catalog_card_id,
        'catalogLanguage', user_cards.catalog_language,
        'catalogImageUrl', user_cards.catalog_image_url,
        'photoAssetId', user_cards.photo_asset_id,
        'photoZoom', user_cards.photo_zoom,
        'photoHorizontal', user_cards.photo_horizontal,
        'photoVertical', user_cards.photo_vertical
      )), '[]')
      from public.user_cards
      where user_cards.id in (
        select pocket_placements.user_card_id
        from public.pocket_placements
        join public.page_faces on page_faces.id = pocket_placements.page_face_id
        join public.binder_leaves on binder_leaves.id = page_faces.leaf_id
        where binder_leaves.binder_id = binders.id
      )
    ),
    'designs', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', face_designs.id,
        'faceId', face_designs.page_face_id,
        'assetId', face_designs.asset_id,
        'width', face_designs.pixel_width,
        'height', face_designs.pixel_height,
        'region', face_designs.region,
        'gapMode', face_designs.gap_mode,
        'zoom', face_designs.zoom,
        'horizontal', face_designs.horizontal,
        'vertical', face_designs.vertical,
        'revision', face_designs.revision
      ) order by face_designs.created_at), '[]')
      from public.face_designs
      join public.page_faces on page_faces.id = face_designs.page_face_id
      join public.binder_leaves on binder_leaves.id = page_faces.leaf_id
      where face_designs.binder_id = binders.id
        and binder_leaves.binder_id = binders.id
    ),
    'previews', (
      select coalesce(
        jsonb_agg(jsonb_build_object('assetId', preview.asset_id, 'path', preview.path)),
        '[]'
      )
      from sharing.list_previews(shared.binder_id, shared.owner_id) as preview
    )
  )
  from sharing.find_binder(token) as shared
  join public.binders on binders.id = shared.binder_id
$$;
