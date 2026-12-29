import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';

import { createSupabaseStub } from '../testing/createSupabaseStub';
import { listAllRows } from './listAllRows';

const createRows = (length: number) => Array.from({ length }, (_, id) => ({ id }));

const setup = (status: number, body?: unknown) => {
  const { getClient, request } = createSupabaseStub(status, body);
  const client: SupabaseClient = getClient();
  const list = () =>
    listAllRows((from, to) =>
      client.from('rows').select('id', { count: 'exact' }).range(from, to),
    );
  const answer = (rows: unknown, total: number | null) =>
    request.mockResolvedValueOnce(
      Response.json(rows, {
        headers: total === null ? {} : { 'Content-Range': `*/${total}` },
      }),
    );
  const readOffsets = () =>
    request.mock.calls.map(([url]) => new URL(String(url)).searchParams.get('offset'));
  return { answer, list, readOffsets };
};

describe('listAllRows', () => {
  it('reads a short or empty list with one request', async () => {
    const short = setup(200, createRows(2));
    expect(await short.list()).toEqual(createRows(2));
    expect(short.readOffsets()).toEqual(['0']);

    expect(await setup(200, []).list()).toEqual([]);
  });

  it('continues after a page that the server made shorter', async () => {
    const { answer, list, readOffsets } = setup(500);
    const rows = createRows(5);
    answer(rows.slice(0, 2), 5);
    answer(rows.slice(2, 4), 5);
    answer(rows.slice(4), 5);

    expect(await list()).toEqual(rows);
    expect(readOffsets()).toEqual(['0', '2', '4']);
  });

  it('fails when a later page fails', async () => {
    const { answer, list } = setup(403, { code: '42501', message: 'Denied' });
    answer(createRows(2), 5);

    await expect(list()).rejects.toMatchObject({ code: '42501' });
  });

  it.each([
    ['the total changes', createRows(2), 4],
    ['rows are missing', [], 5],
    ['there is no total', createRows(2), null],
  ])('fails when %s', async (_, rows, total) => {
    const { answer, list } = setup(500);
    answer(createRows(2), 5);
    answer(rows, total);

    await expect(list()).rejects.toThrow('complete list');
  });
});
