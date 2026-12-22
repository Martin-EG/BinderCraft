alter table public.user_cards
  add column catalog_provider text check (catalog_provider = 'tcgdex'),
  add column catalog_card_id text check (char_length(catalog_card_id) between 1 and 64),
  add column catalog_language text check (catalog_language in ('en', 'es', 'ja')),
  add column catalog_image_url text check (
    char_length(catalog_image_url) <= 200
    and catalog_image_url ~ '^https://assets\.tcgdex\.net/[A-Za-z0-9._/-]+$'
  ),
  add constraint user_cards_catalog_reference_check check (
    num_nonnulls(catalog_provider, catalog_card_id, catalog_language) in (0, 3)
    and (catalog_image_url is null or catalog_provider is not null)
  );

grant insert (catalog_provider, catalog_card_id, catalog_language, catalog_image_url)
  on public.user_cards to authenticated;
