import { describe, expect, it, vi } from 'vitest';

import { createDatabase } from './createDatabase';
import type { Run } from './createRunner';

const createFake = (output = '') => {
  const run = vi.fn<Run>().mockResolvedValue(Buffer.from(output));
  return { database: createDatabase(run), run };
};

describe('createDatabase', () => {
  it('dumps only rows of the application and account tables', async () => {
    const { database, run } = createFake('rows');

    await expect(database.dump()).resolves.toEqual(Buffer.from('rows'));
    const [command, args] = run.mock.calls[0] ?? [];
    expect(command).toBe('pg_dump');
    expect(args).toEqual(
      expect.arrayContaining(['--data-only', '--table=public.*', '--table=auth.users']),
    );
  });

  it('reads counts and lists from queries', async () => {
    await expect(createFake('2\n').database.countUsers()).resolves.toBe(2);
    await expect(createFake('["1"]').database.listMigrations()).resolves.toEqual(['1']);
    await expect(createFake('[]').database.listFiles()).resolves.toEqual([]);
  });

  it('loads a dump in one transaction after emptying the tables', async () => {
    const { database, run } = createFake();

    await database.load(Buffer.from('COPY rows;'));

    const [command, args, input] = run.mock.calls[0] ?? [];
    expect(command).toBe('psql');
    expect(args).toContain('--single-transaction');
    expect(args).toContain('--set=ON_ERROR_STOP=1');
    const sql = Buffer.from(input ?? []).toString();
    expect(sql.indexOf('truncate')).toBeLessThan(sql.indexOf('COPY rows;'));
    expect(sql).toContain('session_replication_role = replica');
  });
});
