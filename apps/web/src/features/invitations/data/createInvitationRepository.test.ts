import { describe, expect, it } from 'vitest';

import { createSupabaseStub } from '@features/common/testing/createSupabaseStub';

import { createInvitationRepository } from './createInvitationRepository';

const setup = (status: number, body?: unknown) => {
  const stub = createSupabaseStub(status, body);
  return { ...stub, repository: createInvitationRepository(stub.getClient) };
};

describe('createInvitationRepository', () => {
  it('reads who can invite', async () => {
    expect(await setup(200, []).repository.canInvite()).toBe(false);
    expect(await setup(200, [{ user_id: 'a' }]).repository.canInvite()).toBe(true);
  });

  it('lists, creates and removes codes', async () => {
    const invitations = [{ code: 'A1B2C3D4E5F6', maxUses: 10, useCount: 3 }];
    const { readRequest, repository } = setup(200, invitations);

    expect(await repository.list()).toEqual(invitations);
    await repository.create();
    expect(readRequest().url.pathname).toBe('/rest/v1/rpc/create_invitation');
    await repository.remove('A1B2C3D4E5F6');
    expect(readRequest().method).toBe('DELETE');
    expect(readRequest().url.searchParams.get('code')).toBe('eq.A1B2C3D4E5F6');
  });

  it('reports failures', async () => {
    const { repository } = setup(403, { code: '42501', message: 'Denied' });
    const failure = { code: '42501' };

    await expect(repository.canInvite()).rejects.toMatchObject(failure);
    await expect(repository.list()).rejects.toMatchObject(failure);
    await expect(repository.create()).rejects.toMatchObject(failure);
    await expect(repository.remove('A')).rejects.toMatchObject(failure);
  });
});
