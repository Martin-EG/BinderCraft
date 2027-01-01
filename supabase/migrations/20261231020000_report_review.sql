-- Lets an administrator review reports in the application, records each decision and
-- sends an email when a binder gets a report.

-- Only the operator adds administrators, in the SQL editor.
create table moderation.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- No foreign keys, so a decision stays after its binder or account is deleted.
create table moderation.decisions (
  id bigint generated always as identity primary key,
  binder_id uuid not null,
  action text not null check (action in ('block', 'unblock', 'dismiss')),
  actor_id uuid,
  report_count integer not null default 0,
  created_at timestamptz not null default now()
);

alter table moderation.admins enable row level security;
alter table moderation.decisions enable row level security;

create function moderation.close_reports(target_binder_id uuid)
returns integer
language sql
set search_path = ''
as $$
  with closed as (
    update moderation.reports set resolved_at = now(), token = null
    where binder_id = target_binder_id and resolved_at is null
    returning id
  )
  select count(*)::integer from closed
$$;

create function moderation.record_decision(
  target_binder_id uuid, decision text, closed_count integer
)
returns void
language sql
set search_path = ''
as $$
  insert into moderation.decisions (binder_id, action, actor_id, report_count)
  values (target_binder_id, decision, (select auth.uid()), closed_count)
$$;

create or replace function moderation.dismiss_reports(target_binder_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_count integer := moderation.close_reports(target_binder_id);
begin
  if v_count > 0 then
    perform moderation.record_decision(target_binder_id, 'dismiss', v_count);
  end if;
end;
$$;

create or replace function moderation.block_binder(target_binder_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_blocked_at timestamptz;
  v_count integer;
begin
  select blocked_at into v_blocked_at from public.binder_shares
  where binder_id = target_binder_id for update;
  if not found then
    raise exception 'Shared binder not found';
  end if;
  update public.binder_shares set blocked_at = now()
  where binder_id = target_binder_id and blocked_at is null;
  v_count := moderation.close_reports(target_binder_id);
  if v_blocked_at is null or v_count > 0 then
    perform moderation.record_decision(target_binder_id, 'block', v_count);
  end if;
end;
$$;

create or replace function moderation.unblock_binder(target_binder_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  update public.binder_shares set blocked_at = null
  where binder_id = target_binder_id and blocked_at is not null;
  if found then
    perform moderation.record_decision(target_binder_id, 'unblock', 0);
  end if;
end;
$$;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from moderation.admins where user_id = (select auth.uid())
  )
$$;

create function public.get_moderation_queue()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrators only' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'cases', (
      select coalesce(jsonb_agg(entry order by first_report), '[]')
      from (
        select
          min(reports.created_at) as first_report,
          jsonb_build_object(
            'binderId', binders.id,
            'binderName', binders.name,
            'ownerEmail', users.email,
            'link', '/share#' || (array_agg(reports.token order by reports.id desc))[1],
            'reports', jsonb_agg(jsonb_build_object(
              'id', reports.id,
              'reason', reports.reason,
              'details', reports.details,
              'createdAt', reports.created_at
            ) order by reports.id)
          ) as entry
        from moderation.reports
        join public.binders on binders.id = reports.binder_id
        join auth.users on users.id = binders.owner_id
        where reports.resolved_at is null
        group by binders.id, users.email
      ) as open_cases
    ),
    'blocked', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'binderId', binders.id,
        'binderName', binders.name,
        'ownerEmail', users.email,
        'blockedAt', binder_shares.blocked_at
      ) order by binder_shares.blocked_at desc), '[]')
      from public.binder_shares
      join public.binders on binders.id = binder_shares.binder_id
      join auth.users on users.id = binders.owner_id
      where binder_shares.blocked_at is not null
    ),
    'decisions', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', recent.id,
        'action', recent.action,
        'binderId', recent.binder_id,
        'binderName', binders.name,
        'actorEmail', users.email,
        'isFromEditor', recent.actor_id is null,
        'reportCount', recent.report_count,
        'createdAt', recent.created_at
      ) order by recent.id desc), '[]')
      from (
        select * from moderation.decisions order by id desc limit 50
      ) as recent
      left join public.binders on binders.id = recent.binder_id
      left join auth.users on users.id = recent.actor_id
    )
  );
end;
$$;

create function public.moderate_binder(target_binder_id uuid, decision text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrators only' using errcode = '42501';
  end if;
  if decision = 'block' then
    perform moderation.block_binder(target_binder_id);
  elsif decision = 'unblock' then
    perform moderation.unblock_binder(target_binder_id);
  elsif decision = 'dismiss' then
    perform moderation.dismiss_reports(target_binder_id);
  else
    raise exception 'Unknown decision';
  end if;
end;
$$;

revoke execute on all functions in schema moderation from public, anon, authenticated;
revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.get_moderation_queue() from public, anon;
revoke execute on function public.moderate_binder(uuid, text) from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.get_moderation_queue() to authenticated;
grant execute on function public.moderate_binder(uuid, text) to authenticated;

-- Supabase sends the email from the database, so reports that skip the application count.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_net') then
    create extension if not exists pg_net;
  end if;
end;
$$;

-- One email for each binder until its reports are decided. The email holds nothing that
-- the reporter or the owner wrote. A failure never stops the report.
create function moderation.notify_report()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_settings jsonb;
begin
  if exists (
    select 1 from moderation.reports
    where binder_id = new.binder_id and resolved_at is null and id <> new.id
  ) then
    return new;
  end if;

  select jsonb_object_agg(name, decrypted_secret) into v_settings
  from vault.decrypted_secrets
  where name in (
    'report_email_api_key', 'report_email_from', 'report_email_to', 'report_email_site'
  );
  if (select count(*) from jsonb_object_keys(v_settings)) is distinct from 4 then
    raise warning 'Report emails are not configured';
    return new;
  end if;

  perform net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || (v_settings ->> 'report_email_api_key'),
      'Content-Type', 'application/json'
    ),
    body := jsonb_build_object(
      'from', v_settings ->> 'report_email_from',
      'to', v_settings ->> 'report_email_to',
      'subject', 'BinderCraft: a shared binder was reported',
      'text', 'Reason: ' || new.reason || chr(10) || 'Review it at '
        || rtrim(v_settings ->> 'report_email_site', '/') || '/admin/reports'
    )
  );
  return new;
exception when others then
  raise warning 'The report email was not sent: %', sqlerrm;
  return new;
end;
$$;
revoke execute on function moderation.notify_report() from public, anon, authenticated;

create trigger reports_notify after insert on moderation.reports
  for each row execute function moderation.notify_report();
