import { describe, expect, it } from 'vitest';

import { createSupabaseStub } from '../testing/createSupabaseStub';
import { createCloudCardRepository } from './createCloudCardRepository';
import { sampleCards } from './sampleCards';

const card = { id: 'card', name: 'Own card', setName: 'Set', collectorNumber: '1' };

const setup = (status: number, body?: unknown) => {
  const stub = createSupabaseStub(status, body);
  return { ...stub, repository: createCloudCardRepository(stub.getClient) };
};

describe('createCloudCardRepository', () => {
  it('lists newest personal cards before samples', async () => {
    const { readRequest, repository } = setup(200, [card]);

    expect(await repository.list()).toEqual([card, ...sampleCards]);
    expect(readRequest().url.searchParams.get('order')).toBe('created_at.desc');
  });

  it('saves normalized values without sending an owner', async () => {
    const { readRequest, repository } = setup(201);

    expect(await repository.save({ ...card, name: ' Own card ' })).toEqual(card);
    expect(readRequest().body).toEqual({
      id: 'card',
      name: 'Own card',
      set_name: 'Set',
      collector_number: '1',
    });
  });

  it('surfaces failures', async () => {
    const { repository } = setup(401, { code: '42501', message: 'Denied' });

    await expect(repository.list()).rejects.toMatchObject({ code: '42501' });
    await expect(repository.save(card)).rejects.toMatchObject({ code: '42501' });
  });
});
