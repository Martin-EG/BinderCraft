import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { binderTemplates, createBinder } from '@bindercraft/domain';

import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

const createId = () => crypto.randomUUID();
const template = binderTemplates.find(({ key }) => key === 'compact-4');
if (!template) throw new Error('Expected a template');

const OWNED = `
  select
    (select count(*)::int from auth.users where id = $1) as users,
    (select count(*)::int from inviters where user_id = $1) as inviters,
    (select count(*)::int from invitations where created_by = $1) as invitations,
    (select count(*)::int from user_cards where owner_id = $1) as cards,
    (select count(*)::int from binders where owner_id = $1) as binders`;
const PARTS = `
  select
    (select count(*)::int from binder_leaves) as leaves,
    (select count(*)::int from page_faces) as faces,
    (select count(*)::int from pocket_placements) as placements,
    (select count(*)::int from binder_shares) as shares`;

let database: TestDatabase;
let owner: string;

const run = (userId: string | null, sql: string, values: unknown[] = []) =>
  database.runAs(
    userId,
    async (transaction) => (await transaction.query(sql, values)).rows,
  );
const deleteAccount = (userId: string | null) =>
  run(userId, 'select public.delete_account()');
const count = async (sql: string, values: unknown[] = []) =>
  (await database.admin.query(sql, values)).rows[0];

const addContent = async (userId: string) => {
  const cardId = createId();
  await run(
    userId,
    `insert into user_cards (id, name, set_name, collector_number)
     values ($1, 'Card', '', '')`,
    [cardId],
  );
  const created = createBinder(
    { coverColor: 'cobalt', leafCount: 1, name: 'Mine', template },
    createId,
  );
  const position = { row: 0, column: 0 };
  const placements = [{ id: createId(), type: 'card' as const, cardId, position }];
  const leaves = created.leaves.map((leaf) => ({
    ...leaf,
    front: { ...leaf.front, placements },
  }));
  const document = JSON.stringify({ ...created, leaves });
  await run(userId, 'select public.save_binder($1::jsonb)', [document]);
  await run(userId, 'select public.share_binder($1)', [created.id]);
  await database.admin.query('insert into inviters values ($1)', [userId]);
  await run(userId, 'select public.create_invitation()');
};

beforeAll(async () => {
  database = await createTestDatabase();
});
beforeEach(async () => {
  owner = await database.addUser();
  await addContent(owner);
});

describe('delete_account', () => {
  it('deletes everything of the account and nothing of others', async () => {
    const other = await database.addUser();
    const partsBefore = await count(PARTS);
    await addContent(other);
    await deleteAccount(other);

    const none = { users: 0, inviters: 0, invitations: 0, cards: 0, binders: 0 };
    const all = { users: 1, inviters: 1, invitations: 1, cards: 1, binders: 1 };
    expect(await count(OWNED, [other])).toEqual(none);
    expect(await count(OWNED, [owner])).toEqual(all);
    expect(await count(PARTS)).toEqual(partsBefore);
  });

  it('waits until the files of the account are removed', async () => {
    const add = `insert into storage.objects (bucket_id, name) values ('artwork', $1)`;
    const other = await database.addUser();
    await database.admin.query(add, [`${other}/${createId()}/preview`]);
    await database.admin.query(add, [`${owner}/${createId()}/original`]);

    await expect(deleteAccount(owner)).rejects.toMatchObject({ code: 'PT409' });
    expect(await count(OWNED, [owner])).toMatchObject({ binders: 1, users: 1 });

    await run(owner, 'delete from storage.objects');
    await deleteAccount(owner);
    expect(await count(OWNED, [owner])).toMatchObject({ binders: 0, users: 0 });
  });

  it('refuses visitors', async () => {
    await expect(deleteAccount(null)).rejects.toThrow('permission denied');
  });

  it('covers every table that belongs to an account', async () => {
    const { rows } = await database.admin.query(
      `select conrelid::regclass::text as name from pg_constraint
       where confrelid = 'auth.users'::regclass and confdeltype <> 'c'`,
    );

    expect(rows).toEqual([]);
  });
});
