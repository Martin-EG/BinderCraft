import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { binderTemplates, createBinder } from '@bindercraft/domain';

import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

const createId = () => crypto.randomUUID();
const template = binderTemplates.find(({ key }) => key === 'compact-4');
if (!template) throw new Error('Expected a template');

let binderId: string;
let database: TestDatabase;
let owner: string;
let token: string;

const run = <Row>(userId: string | null, sql: string, values: unknown[] = []) =>
  database.runAs(
    userId,
    async (transaction) => (await transaction.query<Row>(sql, values)).rows,
  );
const share = async () => {
  const sql = 'select public.share_binder($1) as token';
  const [row] = await run<{ token: string }>(owner, sql, [binderId]);
  if (!row) throw new Error('Expected a token');
  return row.token;
};
const report = async (link = token, reason = 'rights', details = ' My art ') => {
  const sql = 'select public.report_shared_binder($1, $2, $3) as sent';
  return (await run<{ sent: boolean }>(null, sql, [link, reason, details]))[0]?.sent;
};
const isShared = async (link = token) => {
  const sql = 'select public.get_shared_binder($1) is not null as works';
  return (await run<{ works: boolean }>(null, sql, [link]))[0]?.works;
};
const listOpenReports = async () => {
  const sql = 'select * from moderation.open_reports where binder_id = $1';
  return (await database.admin.query(sql, [binderId])).rows;
};
const decide = (action: 'block_binder' | 'dismiss_reports' | 'unblock_binder') =>
  database.admin.query(`select moderation.${action}($1)`, [binderId]);

beforeAll(async () => {
  database = await createTestDatabase();
});
beforeEach(async () => {
  owner = await database.addUser();
  const binder = createBinder(
    { coverColor: 'cobalt', leafCount: 1, name: 'Mine', template },
    createId,
  );
  binderId = binder.id;
  await run(owner, 'select public.save_binder($1::jsonb)', [JSON.stringify(binder)]);
  token = await share();
});

describe('binder reports', () => {
  it('stores a report that the operator can open', async () => {
    expect(await report()).toBe(true);

    expect(await listOpenReports()).toEqual([
      expect.objectContaining({
        binder_name: 'Mine',
        details: 'My art',
        link: `/share#${token}`,
        reason: 'rights',
      }),
    ]);
  });

  it('refuses unknown links, reasons and long details', async () => {
    expect(await report('unknown')).toBe(false);
    await expect(report(token, 'spam')).rejects.toThrow('check constraint');
    await expect(report(token, 'other', 'a'.repeat(1001))).rejects.toThrow(
      'check constraint',
    );
    expect(await listOpenReports()).toEqual([]);
  });

  it('keeps at most 20 open reports for one binder', async () => {
    for (let count = 0; count < 21; count += 1) expect(await report()).toBe(true);

    expect(await listOpenReports()).toHaveLength(20);
  });

  it('blocks a link until the operator allows it again', async () => {
    await report();
    await decide('block_binder');
    expect(await isShared()).toBe(false);
    expect(await report()).toBe(false);
    expect(await listOpenReports()).toEqual([]);

    await run(owner, 'update binder_shares set is_active = true where binder_id = $1', [
      binderId,
    ]);
    expect(await isShared()).toBe(false);
    await expect(share()).rejects.toMatchObject({ code: 'PT403' });
    await expect(
      run(owner, 'update binder_shares set blocked_at = null'),
    ).rejects.toThrow('permission denied');

    await decide('unblock_binder');
    expect(await isShared()).toBe(true);
    expect(await isShared(await share())).toBe(true);
  });

  it('forgets the link when a report is dismissed', async () => {
    await report();
    await decide('dismiss_reports');

    expect(await isShared()).toBe(true);
    const sql = 'select token from moderation.reports where binder_id = $1';
    expect((await database.admin.query(sql, [binderId])).rows).toEqual([{ token: null }]);
  });

  it('explains that an unknown binder cannot be blocked', async () => {
    await expect(
      database.admin.query('select moderation.block_binder($1)', [createId()]),
    ).rejects.toThrow('Shared binder not found');
  });

  it('keeps reports and decisions away from accounts and visitors', async () => {
    for (const userId of [owner, null]) {
      for (const sql of [
        'select * from moderation.reports',
        'select * from moderation.open_reports',
        `select moderation.unblock_binder('${binderId}')`,
      ]) {
        await expect(run(userId, sql)).rejects.toThrow('permission denied');
      }
    }
  });
});
