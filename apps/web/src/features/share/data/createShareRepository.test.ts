import { describe, expect, it } from 'vitest';

import { createSupabaseStub } from '@features/common/testing/createSupabaseStub';

import { testToken } from '../testing/sharedFixture';
import { createShareRepository } from './createShareRepository';

const setup = (status: number, body?: unknown) => {
  const stub = createSupabaseStub(status, body);
  return { ...stub, repository: createShareRepository(stub.getClient) };
};

describe('createShareRepository', () => {
  it('creates a token for one binder', async () => {
    const { readRequest, repository } = setup(200, testToken);

    expect(await repository.createToken('binder')).toBe(testToken);
    expect(readRequest().url.pathname).toBe('/rest/v1/rpc/share_binder');
    expect(readRequest().body).toEqual({ target_binder_id: 'binder' });
  });

  it.each([
    [[], 'none'],
    [[{ blockedAt: null, isActive: true }], 'on'],
    [[{ blockedAt: null, isActive: false }], 'off'],
    [[{ blockedAt: '2026-12-28T00:00:00Z', isActive: true }], 'blocked'],
  ])('reads %o as %s', async (rows, status) => {
    const { readRequest, repository } = setup(200, rows);

    expect(await repository.getStatus('binder')).toBe(status);
    expect(readRequest().url.searchParams.get('binder_id')).toBe('eq.binder');
  });

  it('turns exactly one link on or off', async () => {
    const { readRequest, repository } = setup(200, { binder_id: 'binder' });
    await repository.setActive('binder', false);

    expect(readRequest()).toMatchObject({ body: { is_active: false }, method: 'PATCH' });
    expect(readRequest().url.searchParams.get('binder_id')).toBe('eq.binder');
  });

  it('reports failures', async () => {
    const { repository } = setup(403, { code: '42501', message: 'Denied' });
    const failure = { code: '42501' };

    await expect(repository.createToken('binder')).rejects.toMatchObject(failure);
    await expect(repository.getStatus('binder')).rejects.toMatchObject(failure);
    await expect(repository.setActive('binder', true)).rejects.toMatchObject(failure);
  });
});
