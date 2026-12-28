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
  it('fills only the missing images', async () => {
    const cards = [createCard(1, 'own'), createCard(2, null), createCard(3, null)];
    const loadImageUrls = vi.fn(async () => ({ 'old-2': 'other' }));

    expect(await fillMissingImages(cards, loadImageUrls)).toEqual([
      createCard(1, 'own'),
      createCard(2, 'other'),
      createCard(3, null),
    ]);
    expect(loadImageUrls).toHaveBeenCalledExactlyOnceWith(['old-2', 'old-3']);
  });

  it('requests nothing when every card has an image', async () => {
    const loadImageUrls = vi.fn();
    const cards = [createCard(1, 'own')];

    expect(await fillMissingImages(cards, loadImageUrls)).toEqual(cards);
    expect(loadImageUrls).not.toHaveBeenCalled();
  });

  it('keeps the cards when the images fail', async () => {
    const cards = [createCard(1, null)];
    const loadImageUrls = vi.fn().mockRejectedValue(new Error('Offline'));

    expect(await fillMissingImages(cards, loadImageUrls)).toEqual(cards);
  });
});
