import { beforeEach, describe, expect, it } from 'vitest';

import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

let database: TestDatabase;
let inviter: string;

const run = <Row>(userId: string | null, sql: string, values: unknown[] = []) =>
  database.runAs(
    userId,
    async (transaction) => (await transaction.query<Row>(sql, values)).rows,
  );

const createCode = async (userId = inviter): Promise<string> => {
  const [row] = await run<{ code: string }>(userId, 'select create_invitation() as code');
  if (!row) throw new Error('Expected a code');
  return row.code;
};

const isOpen = async (code: string) => {
  const sql = 'select is_invitation_open($1) as open';
  return (await run<{ open: boolean }>(null, sql, [code]))[0]?.open;
};

beforeEach(async () => {
  database = await createTestDatabase();
  inviter = await database.addUser();
  await database.admin.query('insert into inviters values ($1)', [inviter]);
});

describe('invitations', () => {
  it('admits ten accounts with one code', async () => {
    const code = await createCode();
    expect(code).toMatch(/^[0-9A-F]{12}$/);

    for (let count = 0; count < 10; count += 1) {
      expect(await isOpen(code)).toBe(true);
      await database.addUser(code);
    }

    expect(await isOpen(code)).toBe(false);
    await expect(database.addUser(code)).rejects.toMatchObject({ code: '42501' });
    expect(await run(inviter, 'select use_count, max_uses from invitations')).toEqual([
      { max_uses: 10, use_count: 10 },
    ]);
  });

  it('rejects accounts without a valid code', async () => {
    await createCode();
    const insertUser = (data: string | null) =>
      database.admin.query(
        'insert into auth.users (id, raw_user_meta_data) values (gen_random_uuid(), $1)',
        [data],
      );

    await expect(insertUser(null)).rejects.toMatchObject({ code: '42501' });
    await expect(insertUser('{}')).rejects.toMatchObject({ code: '42501' });
    await expect(database.addUser('000000000000')).rejects.toMatchObject({
      code: '42501',
    });
  });

  it('stops admitting accounts after a code is deleted', async () => {
    const code = await createCode();
    await run(inviter, 'delete from invitations where code = $1', [code]);

    expect(await isOpen(code)).toBe(false);
    await expect(database.addUser(code)).rejects.toMatchObject({ code: '42501' });
  });

  it('lets only inviters create codes', async () => {
    const guest = await database.addUser();

    await expect(createCode(guest)).rejects.toMatchObject({ code: '42501' });
    await expect(run(null, 'select create_invitation()')).rejects.toMatchObject({
      code: '42501',
    });
    await expect(
      run(guest, 'insert into inviters values ($1)', [guest]),
    ).rejects.toMatchObject({ code: '42501' });
    expect(await run(guest, 'select * from inviters')).toEqual([]);
    expect(await run(inviter, 'select * from inviters')).toHaveLength(1);
  });

  it('keeps codes private and their limits fixed', async () => {
    const code = await createCode();
    const guest = await database.addUser();

    expect(await run(guest, 'select * from invitations')).toEqual([]);
    await run(guest, 'delete from invitations where code = $1', [code]);
    expect(await isOpen(code)).toBe(true);
    await expect(run(null, 'select * from invitations')).rejects.toMatchObject({
      code: '42501',
    });
    await expect(
      run(inviter, 'update invitations set use_count = 0'),
    ).rejects.toMatchObject({ code: '42501' });
  });
});
