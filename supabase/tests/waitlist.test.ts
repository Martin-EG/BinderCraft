import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

const MAX_ENTRIES = 50_000;
const REQUESTS_PER_MINUTE = 300;

let database: TestDatabase;

const run = (userId: string | null, sql: string, values: unknown[] = []) =>
  database.runAs(
    userId,
    async (transaction) => (await transaction.query(sql, values)).rows,
  );
const join = (email: string, locale = 'en', userId: string | null = null) =>
  run(userId, 'select public.join_waitlist($1, $2, $3) as result', [
    email,
    locale,
    '2026-12',
  ]);
const leave = (email: string, userId: string | null = null) =>
  run(userId, 'select public.leave_waitlist($1) as result', [email]);
const listEntries = async () => {
  const sql =
    'select email, locale, consent_version from waitlist.entries order by email';
  return (await database.admin.query(sql)).rows;
};
const setCount = (action: string, count: number, age = '0 seconds') =>
  database.admin.query(
    `insert into waitlist.activity values ($1, now() - $3::interval, $2)`,
    [action, count, age],
  );

beforeAll(async () => {
  database = await createTestDatabase();
});
beforeEach(() =>
  database.admin.exec('truncate waitlist.entries; truncate waitlist.activity'),
);

describe('waitlist', () => {
  it('keeps the email, the language and the accepted text', async () => {
    await join(' Ana@Example.com ', 'es');

    expect(await listEntries()).toEqual([
      { consent_version: '2026-12', email: 'ana@example.com', locale: 'es' },
    ]);
  });

  it('answers a repeated email like a new one and keeps the first entry', async () => {
    const first = await join('ana@example.com', 'es');
    const repeated = await join('ANA@example.com', 'en');

    expect(repeated).toEqual(first);
    expect(await listEntries()).toEqual([
      expect.objectContaining({ email: 'ana@example.com', locale: 'es' }),
    ]);
  });

  it('removes an email and answers the same for an unknown one', async () => {
    await join('ana@example.com');
    await join('leo@example.com');
    const removed = await leave(' Ana@example.com');

    expect(await leave('nobody@example.com')).toEqual(removed);
    expect(await listEntries()).toEqual([
      expect.objectContaining({ email: 'leo@example.com' }),
    ]);
  });

  it.each([
    ['ana', 'en'],
    ['ana@example', 'en'],
    ['ana maria@example.com', 'en'],
    [`${'a'.repeat(250)}@b.co`, 'en'],
    ['=HYPERLINK("http://example.com/@a.b")', 'en'],
    ["+cmd|'/c'!A0@example.com", 'en'],
    ['-1@example.com', 'en'],
    ['ana,leo@example.com', 'en'],
    ['ana;leo@example.com', 'en'],
    ['<ana@example.com>', 'en'],
    ['[ana]@example.com', 'en'],
    ['ana\\leo@example.com', 'en'],
    ['ana@example.com', 'fr'],
  ])('refuses %s in %s', async (email, locale) => {
    await expect(join(email, locale)).rejects.toThrow('check constraint');
  });

  it('accepts the usual signs inside an email', async () => {
    await join("o'neil+beta-1=a@mail.example.com");

    expect(await listEntries()).toHaveLength(1);
  });

  it('stops growing when it is full, without revealing who is on it', async () => {
    await join('ana@example.com');
    await database.admin.query(
      `insert into waitlist.entries
       select number || '@example.com', 'en', '1' from generate_series(2, $1::int) number`,
      [MAX_ENTRIES],
    );
    const full = { code: 'PT429', message: 'Waitlist is full' };

    await expect(join('new@example.com')).rejects.toMatchObject(full);
    await expect(join('ana@example.com')).rejects.toMatchObject(full);
    await leave('ana@example.com');
    await join('new@example.com');
    await expect(join('ana@example.com')).rejects.toMatchObject(full);
  });

  it('limits the requests of one minute, also for repeated emails', async () => {
    await join('ana@example.com');
    await database.admin.query('update waitlist.activity set request_count = $1', [
      REQUESTS_PER_MINUTE - 1,
    ]);
    await join('ana@example.com');

    await expect(join('ana@example.com')).rejects.toMatchObject({ code: 'PT429' });
    await expect(join('new@example.com')).rejects.toMatchObject({ code: 'PT429' });
  });

  it('opens again after a minute and counts removals separately', async () => {
    await setCount('join', REQUESTS_PER_MINUTE, '61 seconds');
    await setCount('leave', REQUESTS_PER_MINUTE);

    await join('ana@example.com');
    expect(await listEntries()).toHaveLength(1);
    await expect(leave('ana@example.com')).rejects.toMatchObject({ code: 'PT429' });
  });

  it('keeps the list away from accounts and visitors', async () => {
    await join('ana@example.com');
    const owner = await database.addUser();

    for (const userId of [owner, null]) {
      for (const sql of [
        'select * from waitlist.entries',
        'delete from waitlist.entries',
        'select * from waitlist.activity',
        `select waitlist.count_request('join')`,
      ]) {
        await expect(run(userId, sql)).rejects.toThrow('permission denied');
      }
    }
    await expect(join('leo@example.com', 'en', owner)).rejects.toThrow(
      'permission denied',
    );
    await expect(leave('ana@example.com', owner)).rejects.toThrow('permission denied');
  });
});
