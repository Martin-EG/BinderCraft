import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { cardRepository } from '@features/cards/data/cardRepository';
import { photoCard } from '@features/cards/testing/photoCard';
import { artworkStorage } from '@features/images/data/artworkStorage';
import { createTestImage } from '@features/images/testing/createTestImage';

import { saveCard } from './saveCard';

const details = { collectorNumber: '', game: '', name: 'Nova', setName: '' };
const framing = { zoom: 200, horizontal: 0, vertical: 0 };
const readFirst = async () => (await cardRepository.list())[0];

beforeEach(async () => {
  localStorage.clear();
  await cardRepository.save(photoCard);
});
afterEach(() => vi.restoreAllMocks());

describe('saveCard', () => {
  it('adds a card with a photo', async () => {
    const photo = { framing, image: createTestImage(), type: 'replace' } as const;
    await saveCard({ card: null, details, id: 'new', photo });

    expect(await readFirst()).toMatchObject({ id: 'new', photo: { framing } });
  });

  it('keeps an unchanged photo', async () => {
    const remove = vi.spyOn(artworkStorage, 'remove');
    await saveCard({
      card: photoCard,
      details,
      id: photoCard.id,
      photo: { type: 'keep' },
    });

    expect(await readFirst()).toMatchObject({ name: 'Nova', photo: photoCard.photo });
    expect(remove).not.toHaveBeenCalled();
  });

  it('deletes the old photo only after the card changes', async () => {
    const remove = vi.spyOn(artworkStorage, 'remove');
    const input = {
      card: photoCard,
      details,
      id: photoCard.id,
      photo: { type: 'remove' },
    } as const;
    vi.spyOn(cardRepository, 'update').mockRejectedValueOnce(new Error('Offline'));
    await expect(saveCard(input)).rejects.toThrow('Offline');
    expect(remove).not.toHaveBeenCalled();

    await saveCard(input);
    expect(remove).toHaveBeenCalledExactlyOnceWith(['photo-asset']);
    expect((await readFirst())?.photo).toBeUndefined();
  });
});
