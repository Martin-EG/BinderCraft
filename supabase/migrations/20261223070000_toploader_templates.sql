insert into public.binder_template_versions
  (key, version, row_count, column_count, max_leaves)
values
  ('toploader-4', 1, 2, 2, 12),
  ('toploader-9', 1, 3, 3, 12)
on conflict (key, version) do nothing;
