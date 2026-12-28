import { describe, expect, it, vi } from 'vitest';

import type { CatalogCard } from '../types/catalog';
import { loadImageUrls } from './loadImageUrls';

const createCard = (id: string, imageUrl: string | null): CatalogCard => ({
  id,
  imageUrl,
  name: id,
  number: '1',
  setId: 'old',
});

describe('loadImageUrls', () => {
  it('maps card identifiers to the images that exist', async () => {
    const listCardsById = async () => [createCard('a', 'image'), createCard('b', null)];

    expect(await loadImageUrls(['a', 'b', 'c'], listCardsById)).toEqual({ a: 'image' });
  });

  it('requests nothing without identifiers', async () => {
    const listCardsById = vi.fn();

    expect(await loadImageUrls([], listCardsById)).toEqual({});
    expect(listCardsById).not.toHaveBeenCalled();
  });

  it('splits long lists', async () => {
    const ids = Array.from({ length: 201 }, (_, index) => `old-${index}`);
    const listCardsById = vi.fn(async (batch: readonly string[]) =>
      batch.map((id) => createCard(id, 'image')),
    );

    expect(Object.keys(await loadImageUrls(ids, listCardsById))).toHaveLength(201);
    expect(listCardsById.mock.calls.map(([batch]) => batch.length)).toEqual([200, 1]);
  });
});
