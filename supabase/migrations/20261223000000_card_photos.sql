alter table public.user_cards
  add column game text not null default ''
    check (game = btrim(game) and char_length(game) <= 40),
  add column photo_asset_id uuid,
  add column photo_zoom smallint check (photo_zoom between 100 and 400),
  add column photo_horizontal smallint check (photo_horizontal between 0 and 100),
  add column photo_vertical smallint check (photo_vertical between 0 and 100),
  add constraint user_cards_photo_check check (
    num_nonnulls(photo_asset_id, photo_zoom, photo_horizontal, photo_vertical) in (0, 4)
  );

grant insert (game, photo_asset_id, photo_zoom, photo_horizontal, photo_vertical)
  on public.user_cards to authenticated;
grant update (
  name, set_name, collector_number, game,
  photo_asset_id, photo_zoom, photo_horizontal, photo_vertical
) on public.user_cards to authenticated;
grant delete on public.user_cards to authenticated;

create policy "Owners change cards" on public.user_cards
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
create policy "Owners delete cards" on public.user_cards
  for delete to authenticated using (owner_id = (select auth.uid()));
