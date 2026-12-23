import { describe, expect, it } from 'vitest';

import { createSupabaseStub } from '@features/common/testing/createSupabaseStub';

import { createBinderArchive } from './createBinderArchive';

const setup = (status: number, body?: unknown) => {
  const stub = createSupabaseStub(status, body);
  return { ...stub, archive: createBinderArchive(stub.getClient) };
};

describe('createBinderArchive', () => {
  it('lists the identities of archived binders', async () => {
    const { archive, readRequest } = setup(200, [{ id: 'a' }, { id: 'b' }]);

    expect(await archive.listIds()).toEqual(['a', 'b']);
    expect(readRequest().url.searchParams.get('archived_at')).toBe('not.is.null');
  });

  it('archives and restores exactly one binder', async () => {
    const { archive, readRequest } = setup(204);
    await archive.setArchived('a', true);
    expect(readRequest()).toMatchObject({
      body: { archived_at: expect.any(String) },
      method: 'PATCH',
    });
    expect(readRequest().url.searchParams.get('id')).toBe('eq.a');

    await archive.setArchived('a', false);
    expect(readRequest().body).toEqual({ archived_at: null });
  });

  it('reports failures', async () => {
    const { archive } = setup(403, { code: '42501', message: 'Denied' });

    await expect(archive.listIds()).rejects.toMatchObject({ code: '42501' });
    await expect(archive.setArchived('a', true)).rejects.toMatchObject({ code: '42501' });
  });
});
