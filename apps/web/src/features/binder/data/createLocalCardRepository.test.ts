import { beforeEach, describe, expect, it } from 'vitest';

import { createLocalCardRepository } from './createLocalCardRepository';
import { sampleCards } from './sampleCards';

const card = { id: 'mine', name: ' Mine ', setName: '', collectorNumber: '' };

beforeEach(() => localStorage.clear());

const cardRepository = createLocalCardRepository(() => localStorage);

describe('createLocalCardRepository', () => {
  it('starts with sample cards', async () => {
    expect(await cardRepository.list()).toEqual(sampleCards);
  });

  it('lists the newest added cards first', async () => {
    await cardRepository.save(card);
    await cardRepository.save({ ...card, id: 'newest', name: 'Newest' });

    expect((await cardRepository.list()).slice(0, 2).map(({ name }) => name)).toEqual([
      'Newest',
      'Mine',
    ]);
  });

  it('repeats a save without a second copy', async () => {
    await cardRepository.save(card);
    await cardRepository.save(card);

    expect(await cardRepository.list()).toHaveLength(sampleCards.length + 1);
  });

  it('changes and removes a card', async () => {
    await cardRepository.save(card);
    await cardRepository.save({ ...card, id: 'other' });
    await cardRepository.update({ ...card, name: 'Changed' });
    expect((await cardRepository.list())[1]).toMatchObject({ name: 'Changed' });

    await cardRepository.remove('mine');
    expect((await cardRepository.list())[1]).toEqual(sampleCards[0]);
  });

  it('rejects invalid cards and keeps damaged storage intact', async () => {
    await expect(cardRepository.save({ ...card, name: ' ' })).rejects.toThrow();

    localStorage.setItem('bindercraft:cards', '{}');
    await expect(cardRepository.save(card)).rejects.toThrow('invalid');
    expect(localStorage.getItem('bindercraft:cards')).toBe('{}');
  });
});
