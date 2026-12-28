-- People delete their own account. Its cards, binders, designs, share links and
-- invitation codes go with it. Files must be removed through the storage service first.
create function public.delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if exists (
    select 1 from storage.objects
    where bucket_id = 'artwork' and name like v_user_id::text || '/%'
  ) then
    raise exception 'Stored files remain' using errcode = 'PT409';
  end if;
  delete from auth.users where id = v_user_id;
end;
$$;
revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
