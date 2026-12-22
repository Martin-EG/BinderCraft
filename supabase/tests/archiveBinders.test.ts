import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { binderTemplates, createBinder } from '@bindercraft/domain';

import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

const [template] = binderTemplates;
if (!template) throw new Error('Expected a template');
const ARCHIVE =
  'update public.binders set archived_at = now() where id = $1 returning id';

let binder: ReturnType<typeof createBinder>;
let database: TestDatabase;
let owner: string;

const run = (sql: string, values: unknown[] = [], userId: string | null = owner) =>
  database.runAs(userId, (transaction) => transaction.query(sql, values));
const save = (revision: number) =>
  run('select public.save_binder($1::jsonb)', [JSON.stringify({ ...binder, revision })]);
const readBinder = async () => {
  const { rows } = await run(
    'select archived_at is not null as archived, revision from public.binders',
  );
  return rows[0];
};

beforeAll(async () => {
  database = await createTestDatabase();
});
beforeEach(async () => {
  owner = await database.addUser();
  binder = createBinder(
    { coverColor: 'cobalt', leafCount: 1, name: 'Test', template },
    () => crypto.randomUUID(),
  );
  await save(0);
});

describe('archived binders', () => {
  it('archives and restores without changing the revision', async () => {
    expect(await readBinder()).toEqual({ archived: false, revision: 1 });
    await run(ARCHIVE, [binder.id]);
    expect(await readBinder()).toEqual({ archived: true, revision: 1 });

    await run('update public.binders set archived_at = null where id = $1', [binder.id]);
    expect(await readBinder()).toEqual({ archived: false, revision: 1 });
  });

  it('stays archived when a pending edit is saved', async () => {
    await run(ARCHIVE, [binder.id]);
    await save(1);

    expect(await readBinder()).toEqual({ archived: true, revision: 2 });
  });

  it('protects binders of other accounts', async () => {
    const stranger = await database.addUser();
    const { rows } = await run(ARCHIVE, [binder.id], stranger);

    expect(rows).toEqual([]);
    expect(await readBinder()).toMatchObject({ archived: false });
    await expect(run(ARCHIVE, [binder.id], null)).rejects.toMatchObject({
      code: '42501',
    });
  });

  it.each(['name = $$New$$', 'owner_id = gen_random_uuid()', 'revision = 9'])(
    'does not open other columns to direct writes: %s',
    async (change) => {
      await expect(run(`update public.binders set ${change}`)).rejects.toMatchObject({
        code: '42501',
      });
    },
  );
});
