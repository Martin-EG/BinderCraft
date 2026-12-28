import { waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { catalogProvider } from '@features/catalog/data/catalogProvider';
import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { imagelessCard, pickedCard } from '../testing/pickedCard';
import { useEnglishImages } from './useEnglishImages';

afterEach(() => vi.restoreAllMocks());

describe('useEnglishImages', () => {
  it('loads the English images of Spanish cards without one', async () => {
    const cards = [imagelessCard];
    const { result } = renderFeatureHook(() => useEnglishImages(cards));

    await waitFor(() =>
      expect(result.current).toEqual({
        'old-4': 'https://assets.tcgdex.net/en/old/4',
      }),
    );
  });

  it('asks the catalog nothing when no card needs an image', () => {
    const load = vi.spyOn(catalogProvider, 'getEnglishImages');
    renderFeatureHook(() => useEnglishImages([pickedCard]));
    renderFeatureHook(() => useEnglishImages(undefined));

    expect(load).not.toHaveBeenCalled();
  });
});
