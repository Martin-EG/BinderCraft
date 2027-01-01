import { describe, expect, it } from 'vitest';

import { createSupabaseStub } from '@features/common/testing/createSupabaseStub';

import { testQueue } from '../testing/testQueue';
import { createModerationRepository } from './createModerationRepository';

const setup = (status: number, body?: unknown) => {
  const stub = createSupabaseStub(status, body);
  return { ...stub, repository: createModerationRepository(stub.getClient) };
};

describe('createModerationRepository', () => {
  it('asks the database who is an administrator', async () => {
    expect(await setup(200, true).repository.isAdmin()).toBe(true);
    expect(await setup(200, false).repository.isAdmin()).toBe(false);
  });

  it('reads the queue and sends decisions', async () => {
    const { readRequest, repository } = setup(200, testQueue);

    expect(await repository.readQueue()).toEqual(testQueue);
    await repository.decide({ binderId: 'reported', decision: 'block' });
    expect(readRequest().url.pathname).toBe('/rest/v1/rpc/moderate_binder');
    expect(readRequest().body).toEqual({
      decision: 'block',
      target_binder_id: 'reported',
    });
  });

  it('reports failures', async () => {
    const { repository } = setup(403, { code: '42501', message: 'Denied' });
    const failure = { code: '42501' };

    await expect(repository.isAdmin()).rejects.toMatchObject(failure);
    await expect(repository.readQueue()).rejects.toMatchObject(failure);
    await expect(
      repository.decide({ binderId: 'reported', decision: 'dismiss' }),
    ).rejects.toMatchObject(failure);
  });
});
