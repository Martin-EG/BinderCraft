import { waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { catalogProvider } from '../data/catalogProvider';
import { catalogPrinting, imagelessPrinting } from '../testing/catalogFixture';
import { useEnglishImages } from './useEnglishImages';

const createImageless = (_: unknown, index: number) => ({
  ...imagelessPrinting,
  catalog: { ...imagelessPrinting.catalog, cardId: `old-${1000 + index}` },
});

afterEach(() => vi.restoreAllMocks());

describe('useEnglishImages', () => {
  it('loads the English images of Spanish cards without one', async () => {
    const { result } = renderFeatureHook(() => useEnglishImages([imagelessPrinting]));

    await waitFor(() =>
      expect(result.current).toEqual({
        'old-4': 'https://assets.tcgdex.net/en/old/4',
      }),
    );
  });

  it('keeps the images that arrive when another batch fails', async () => {
    const cards = Array.from({ length: 201 }, createImageless);
    const load = vi
      .spyOn(catalogProvider, 'getEnglishImages')
      .mockImplementation(async (cardIds) => {
        if (cardIds.length === 1) throw new Error('Offline');
        return Object.fromEntries(cardIds.map((id) => [id, 'image']));
      });
    const { result } = renderFeatureHook(() => useEnglishImages(cards));

    await waitFor(() => expect(Object.keys(result.current)).toHaveLength(200));
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('asks the catalog nothing when no card needs an image', () => {
    const load = vi.spyOn(catalogProvider, 'getEnglishImages');
    const { result } = renderFeatureHook(() => useEnglishImages([catalogPrinting]));

    expect(result.current).toEqual({});
    expect(load).not.toHaveBeenCalled();
  });
});
