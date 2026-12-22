alter table public.binders add column archived_at timestamptz;

grant update (archived_at) on public.binders to authenticated;

create policy "Owners archive binders" on public.binders
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
