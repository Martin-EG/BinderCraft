import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Binder } from '@bindercraft/domain';
import { buildBinder } from '@bindercraft/domain/testing';
import { createLocalCardRepository } from '@features/cards/data/createLocalCardRepository';
import type { CardRepository } from '@features/cards/types/repository';

import { createRepositoryStub } from '../testing/createRepositoryStub';
import { createLocalBinderRepository } from './createLocalBinderRepository';
import { importLocalData, listPendingBinders } from './importLocalData';

const localBinders = createLocalBinderRepository(() => localStorage);
const localCards = createLocalCardRepository(() => localStorage);
const card = { id: 'local-card', name: 'Own', setName: '', collectorNumber: '' };

const createTarget = (binders = createRepositoryStub()) => {
  const cards = {
    list: vi.fn(async () => []),
    save: vi.fn<CardRepository['save']>(async (saved) => saved),
  };
  return { binders, cards };
};

beforeEach(async () => {
  localStorage.clear();
  await localCards.save(card);
  const front = [
    [0, 0, card.id],
    [0, 1, 'sample-1'],
  ] as const;
  await localBinders.save({
    ...buildBinder([{ front }]),
    coverCardId: card.id,
    id: 'first',
    revision: 0,
  });
  await localBinders.save({ ...buildBinder(), id: 'second', revision: 0 });
});

describe('importLocalData', () => {
  it('copies with new identities and keeps the originals', async () => {
    const target = createTarget();
    await importLocalData(localStorage, target);
    const savedCard = target.cards.save.mock.lastCall?.[0];
    const copy = vi.mocked(target.binders.save).mock.calls[0]?.[0];

    expect(savedCard?.id).not.toBe(card.id);
    expect(copy).toMatchObject({ name: 'Test binder', revision: 0 });
    expect(copy?.id).not.toBe('first');
    expect(copy?.coverCardId).toBe(savedCard?.id);
    expect(copy?.leaves[0]?.front.placements.map(({ cardId }) => cardId)).toEqual([
      savedCard?.id,
      'sample-1',
    ]);
    expect(await localBinders.list()).toHaveLength(2);
    expect(await listPendingBinders(localStorage)).toEqual([]);
  });

  it('resumes after a failure without copying twice', async () => {
    const save = vi
      .fn<(binder: Binder) => Promise<Binder>>()
      .mockImplementationOnce(async (binder) => binder)
      .mockRejectedValueOnce(new Error('Offline'))
      .mockImplementation(async (binder) => binder);
    const target = createTarget(createRepositoryStub({ save }));

    await expect(importLocalData(localStorage, target)).rejects.toThrow('Offline');
    expect(await listPendingBinders(localStorage)).toHaveLength(1);
    await importLocalData(localStorage, target);

    expect(save).toHaveBeenCalledTimes(3);
    expect(target.cards.save).toHaveBeenCalledOnce();
  });
});
