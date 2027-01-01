// Every schema with tables of the application. A test fails when one is missing.
export const APP_SCHEMAS = ['public', 'limits', 'moderation', 'waitlist'];

export const AUTH_TABLES = ['auth.users', 'auth.identities'];

export const LIST_FILES = `
  select coalesce(json_agg(json_build_object(
    'bucket', bucket_id,
    'name', name,
    'type', coalesce(metadata ->> 'mimetype', 'application/octet-stream'),
    'version', md5(coalesce(metadata ->> 'eTag', ''))
  ) order by bucket_id, name), '[]')
  from storage.objects
  where metadata is not null`;

export const LIST_MIGRATIONS = `
  select coalesce(json_agg(version order by version), '[]')
  from supabase_migrations.schema_migrations`;

export const COUNT_USERS = 'select count(*) from auth.users';

const schemaList = APP_SCHEMAS.map((schema) => `'${schema}'`).join(', ');

// Replica mode stops triggers, such as the invitation check, while rows are loaded.
// The migrations add default rows, which the backup replaces.
export const PREPARE_LOAD = `
set session_replication_role = replica;
do $$
declare
  v_tables text;
begin
  select string_agg(format('%I.%I', schemaname, tablename), ', ') into v_tables
  from pg_tables where schemaname in (${schemaList});
  execute 'truncate ' || v_tables || ' cascade';
end;
$$;
`;
