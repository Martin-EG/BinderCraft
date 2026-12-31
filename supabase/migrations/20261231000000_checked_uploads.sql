-- New files only enter through the store-image function, which checks their content.
-- Accounts can still copy their own files, because those were checked before. A copy can
-- declare another type, so only image types are accepted.
alter policy "Owners add artwork" on storage.objects
  with check (
    bucket_id = 'artwork'
    and storage.operation() in ('storage.object.copy', 'object.copy')
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/(original|preview)$'
    and metadata ->> 'mimetype' in ('image/jpeg', 'image/png', 'image/webp')
    and (select limits.has_storage_space())
  );
alter policy "Owners add artwork" on storage.objects rename to "Owners copy artwork";
