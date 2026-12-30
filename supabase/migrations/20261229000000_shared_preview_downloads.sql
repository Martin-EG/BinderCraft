-- A visitor could sign a link with any lifetime, which kept working without the share.
-- Downloads check the share every time. Older storage versions omit the prefix.
alter policy "Visitors read shared previews" on storage.objects
  using (
    bucket_id = 'artwork'
    and storage.operation() in (
      'storage.object.get_authenticated', 'object.get_authenticated'
    )
    and sharing.can_read_preview(name)
  );
