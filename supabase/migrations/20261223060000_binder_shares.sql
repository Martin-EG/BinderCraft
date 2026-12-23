create table public.binder_shares (
  binder_id uuid primary key references public.binders (id) on delete cascade,
  token_hash bytea not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.binder_shares enable row level security;
revoke all on public.binder_shares from anon, authenticated;
grant select (binder_id, is_active, created_at) on public.binder_shares to authenticated;
grant update (is_active) on public.binder_shares to authenticated;

create policy "Owners read shares" on public.binder_shares
  for select to authenticated using (
    exists (
      select 1 from public.binders
      where binders.id = binder_shares.binder_id
        and binders.owner_id = (select auth.uid())
    )
  );
create policy "Owners change shares" on public.binder_shares
  for update to authenticated using (
    exists (
      select 1 from public.binders
      where binders.id = binder_shares.binder_id
        and binders.owner_id = (select auth.uid())
    )
  );

-- Returns the only readable copy of the token and replaces any earlier link.
create function public.share_binder(target_binder_id uuid)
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
    set token_hash = excluded.token_hash, is_active = true, created_at = now();
  return token;
end;
$$;
revoke execute on function public.share_binder(uuid) from public, anon;
grant execute on function public.share_binder(uuid) to authenticated;

-- This schema is not part of the public API.
create schema sharing;
grant usage on schema sharing to anon;

create function sharing.find_binder(token text)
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
$$;

-- Designs of removed leaves stay stored for undo, so only current faces count.
create function sharing.list_previews(target_binder_id uuid, target_owner_id uuid)
returns table (asset_id uuid, path text)
language sql
stable
security definer
set search_path = ''
as $$
  with faces as (
    select page_faces.id
    from public.page_faces
    join public.binder_leaves on binder_leaves.id = page_faces.leaf_id
    where binder_leaves.binder_id = target_binder_id
  ), assets as (
    select face_designs.asset_id
    from public.face_designs
    join faces on faces.id = face_designs.page_face_id
    where face_designs.binder_id = target_binder_id
    union
    select user_cards.photo_asset_id
    from public.pocket_placements
    join faces on faces.id = pocket_placements.page_face_id
    join public.user_cards on user_cards.id = pocket_placements.user_card_id
    where user_cards.photo_asset_id is not null
  )
  select assets.asset_id, target_owner_id || '/' || assets.asset_id || '/preview'
  from assets
$$;

create function sharing.can_read_preview(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from sharing.find_binder(
      nullif(current_setting('request.headers', true), '')::json ->> 'x-share-token'
    ) as shared
    cross join lateral sharing.list_previews(shared.binder_id, shared.owner_id) as preview
    where preview.path = object_name
  )
$$;

revoke execute on all functions in schema sharing from public, anon, authenticated;
grant execute on function sharing.can_read_preview(text) to anon;

create policy "Visitors read shared previews" on storage.objects
  for select to anon using (
    bucket_id = 'artwork' and sharing.can_read_preview(name)
  );

create function public.get_shared_binder(token text)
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
      'coverColor', binders.cover_color,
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
revoke execute on function public.get_shared_binder(text) from public, authenticated;
grant execute on function public.get_shared_binder(text) to anon;
