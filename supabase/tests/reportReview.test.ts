import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import type { AccountContent } from '../testing/createAccountContent';
import { createAccountContent } from '../testing/createAccountContent';
import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

const DENIED = { code: '42501' };

interface Queue {
  readonly blocked: readonly { readonly binderId: string }[];
  readonly cases: readonly { readonly binderId: string; readonly link: string }[];
  readonly decisions: readonly {
    readonly action: string;
    readonly actorEmail: string | null;
    readonly binderId: string;
    readonly isFromEditor: boolean;
    readonly reportCount: number;
  }[];
}

let admin: string;
let database: TestDatabase;
let owner: AccountContent;

const run = <Row>(userId: string | null, sql: string, values: unknown[] = []) =>
  database.runAs(
    userId,
    async (transaction) => (await transaction.query<Row>(sql, values)).rows,
  );
const report = (details = 'My art') =>
  run(null, `select report_shared_binder($1, 'rights', $2)`, [owner.token, details]);
const readQueue = async (userId = admin) => {
  const sql = 'select get_moderation_queue() as queue';
  const [row] = await run<{ queue: Queue }>(userId, sql);
  if (!row) throw new Error('Expected a queue');
  return row.queue;
};
const decide = (decision: string, userId = admin, binderId = owner.binder.id) =>
  run(userId, 'select moderate_binder($1, $2)', [binderId, decision]);
const readDecisions = async () =>
  (await readQueue()).decisions.filter(({ binderId }) => binderId === owner.binder.id);

beforeAll(async () => {
  database = await createTestDatabase();
  admin = await database.addUser();
  await database.admin.query(
    `update auth.users set email = 'admin@example.com' where id = $1`,
    [admin],
  );
  await database.admin.query('insert into moderation.admins values ($1)', [admin]);
});
beforeEach(async () => {
  owner = await createAccountContent(database, 'Reported');
});

describe('report review', () => {
  it('lets only administrators in', async () => {
    await report();
    const sql = 'select is_admin() as allowed';

    expect(await run(admin, sql)).toEqual([{ allowed: true }]);
    expect(await run(owner.userId, sql)).toEqual([{ allowed: false }]);
    for (const userId of [owner.userId, null]) {
      await expect(run(userId, 'select get_moderation_queue()')).rejects.toMatchObject(
        DENIED,
      );
      for (const decision of ['block', 'unblock', 'dismiss']) {
        await expect(
          run(userId, 'select moderate_binder($1, $2)', [owner.binder.id, decision]),
        ).rejects.toMatchObject(DENIED);
      }
    }
    await expect(
      run(owner.userId, `insert into moderation.admins values ('${owner.userId}')`),
    ).rejects.toMatchObject(DENIED);
    expect(await readDecisions()).toEqual([]);
  });

  it('groups the open reports of a binder with its link', async () => {
    await report('First');
    await report('Second');
    const { cases } = await readQueue();

    expect(cases.filter(({ binderId }) => binderId === owner.binder.id)).toEqual([
      expect.objectContaining({
        binderName: 'Reported',
        link: `/share#${owner.token}`,
        reports: [
          expect.objectContaining({ details: 'First', reason: 'rights' }),
          expect.objectContaining({ details: 'Second' }),
        ],
      }),
    ]);
  });

  it('records who blocked, unblocked and dismissed', async () => {
    await report();
    await decide('block');
    expect((await readQueue()).blocked).toContainEqual(
      expect.objectContaining({ binderId: owner.binder.id }),
    );
    await decide('unblock');
    await report();
    await report();
    await decide('dismiss');
    const queue = await readQueue();

    expect(queue.blocked).not.toContainEqual(
      expect.objectContaining({ binderId: owner.binder.id }),
    );
    expect(queue.cases).not.toContainEqual(
      expect.objectContaining({ binderId: owner.binder.id }),
    );
    expect(await readDecisions()).toEqual(
      [
        { action: 'dismiss', reportCount: 2 },
        { action: 'unblock', reportCount: 0 },
        { action: 'block', reportCount: 1 },
      ].map((decision) =>
        expect.objectContaining({
          ...decision,
          actorEmail: 'admin@example.com',
          isFromEditor: false,
        }),
      ),
    );
  });

  it('records nothing when nothing changes', async () => {
    await decide('dismiss');
    await decide('unblock');
    expect(await readDecisions()).toEqual([]);

    await decide('block');
    const { blocked } = await readQueue();
    await decide('block');

    expect(await readDecisions()).toHaveLength(1);
    expect((await readQueue()).blocked).toEqual(blocked);
    await expect(decide('delete')).rejects.toThrow('Unknown decision');
  });

  it('keeps decisions of the SQL editor after the binder is deleted', async () => {
    await report();
    await database.admin.query('select moderation.block_binder($1)', [owner.binder.id]);
    await database.admin.query('delete from binders where id = $1', [owner.binder.id]);

    expect(await readDecisions()).toEqual([
      expect.objectContaining({
        action: 'block',
        actorEmail: null,
        binderName: null,
        isFromEditor: true,
      }),
    ]);
  });
});
