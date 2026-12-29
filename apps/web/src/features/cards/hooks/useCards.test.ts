import { waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { catalogProvider } from '@features/catalog/data/catalogProvider';
import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { cardRepository } from '../data/cardRepository';
import { photoCard } from '../testing/photoCard';
import { imagelessCard } from '../testing/pickedCard';
import { useCards } from './useCards';

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('useCards', () => {
  it('loads the available cards', async () => {
    await cardRepository.save(photoCard);
    const { result } = renderFeatureHook(() => useCards());

    await waitFor(() => expect(result.current.data).toEqual([photoCard]));
  });

  it('shows English images on saved Spanish cards without one', async () => {
    await cardRepository.save(imagelessCard);
    const { result } = renderFeatureHook(() => useCards());

    await waitFor(() =>
      expect(result.current.data?.[0]?.catalog).toMatchObject({
        imageUrl: 'https://assets.tcgdex.net/en/old/4',
        language: 'es',
      }),
    );
  });

  it('keeps the saved cards when the images fail', async () => {
    const load = vi
      .spyOn(catalogProvider, 'getEnglishImages')
      .mockRejectedValue(new Error('Offline'));
    await cardRepository.save(imagelessCard);
    const { result } = renderFeatureHook(() => useCards());

    await waitFor(() => expect(load).toHaveBeenCalled());
    expect(result.current).toMatchObject({
      data: [imagelessCard],
      isError: false,
      isPending: false,
    });
  });
});
