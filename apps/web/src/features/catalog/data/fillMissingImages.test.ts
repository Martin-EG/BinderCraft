import { describe, expect, it, vi } from 'vitest';

import type { CatalogCard } from '../types/catalog';
import { fillMissingImages } from './fillMissingImages';

const createCard = (number: number, imageUrl: string | null): CatalogCard => ({
  id: `old-${number}`,
  imageUrl,
  name: `Card ${number}`,
  number: String(number),
  setId: 'old',
});

describe('fillMissingImages', () => {
  it('fills only the missing images and keeps every other value', async () => {
    const cards = [createCard(1, 'own'), createCard(2, null), createCard(3, null)];
    const listCardsById = vi.fn(async () => [
      { ...createCard(2, 'other'), name: 'Other name' },
    ]);

    expect(await fillMissingImages(cards, listCardsById)).toEqual([
      createCard(1, 'own'),
      createCard(2, 'other'),
      createCard(3, null),
    ]);
    expect(listCardsById).toHaveBeenCalledExactlyOnceWith(['old-2', 'old-3']);
  });

  it('requests nothing when every card has an image', async () => {
    const listCardsById = vi.fn();
    const cards = [createCard(1, 'own')];

    expect(await fillMissingImages(cards, listCardsById)).toEqual(cards);
    expect(listCardsById).not.toHaveBeenCalled();
  });

  it('splits long lists and survives a failed batch', async () => {
    const cards = Array.from({ length: 201 }, (_, index) => createCard(index, null));
    const listCardsById = vi.fn(async (ids: readonly string[]) => {
      if (ids.length === 200) throw new Error('Offline');
      return [createCard(200, 'other')];
    });

    const filled = await fillMissingImages(cards, listCardsById);

    expect(listCardsById).toHaveBeenCalledTimes(2);
    expect(filled).toHaveLength(201);
    expect(filled[0]?.imageUrl).toBeNull();
    expect(filled[200]?.imageUrl).toBe('other');
  });
});
