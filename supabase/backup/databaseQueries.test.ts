import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';
import {
  APP_SCHEMAS,
  COUNT_USERS,
  LIST_FILES,
  LIST_MIGRATIONS,
  PREPARE_LOAD,
} from './databaseQueries';

let database: TestDatabase;

const readFirst = async (sql: string): Promise<unknown> =>
  Object.values((await database.admin.query<object>(sql)).rows[0] ?? {})[0];

beforeAll(async () => {
  database = await createTestDatabase();
});

afterAll(async () => {
  await database.admin.close();
});

describe('databaseQueries', () => {
  it('backs up every schema that has tables', async () => {
    const { rows } = await database.admin.query<{ schema: string }>(`
      select distinct schemaname as schema from pg_tables
      where schemaname not in ('pg_catalog', 'information_schema', 'auth', 'storage')`);

    expect(rows.map(({ schema }) => schema).toSorted()).toEqual(APP_SCHEMAS.toSorted());
  });

  it('lists stored files with their type and a version of their content', async () => {
    await database.admin.exec(`
      insert into storage.objects (bucket_id, name, metadata) values
        ('artwork', 'a/original', '{"eTag": "\\"one\\"", "mimetype": "image/png"}'),
        ('artwork', 'b/original', null)`);

    await expect(readFirst(LIST_FILES)).resolves.toEqual([
      {
        bucket: 'artwork',
        name: 'a/original',
        type: 'image/png',
        version: expect.stringMatching(/^[0-9a-f]{32}$/),
      },
    ]);
  });

  it('lists the applied migrations and counts accounts', async () => {
    await database.admin.exec(`
      create schema supabase_migrations;
      create table supabase_migrations.schema_migrations (version text);
      insert into supabase_migrations.schema_migrations values ('2'), ('1')`);
    await database.addUser();

    await expect(readFirst(LIST_MIGRATIONS)).resolves.toEqual(['1', '2']);
    await expect(readFirst(COUNT_USERS)).resolves.toBe(1);
  });

  it('empties the default rows and stops triggers before a load', async () => {
    await database.admin.exec(PREPARE_LOAD);

    await expect(
      readFirst('select count(*) from public.binder_template_versions'),
    ).resolves.toBe(0);
    // Without replica mode, the invitation check would refuse this account.
    await database.admin.exec(`insert into auth.users (id) values (gen_random_uuid())`);
    await expect(readFirst(COUNT_USERS)).resolves.toBe(2);
  });
});
