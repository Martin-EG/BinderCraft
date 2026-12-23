import { waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { cardRepository } from '../data/cardRepository';
import { photoCard } from '../testing/photoCard';
import { pickedCard } from '../testing/pickedCard';
import { useCardImageUrls } from './useCardImageUrls';

beforeEach(() => localStorage.clear());

describe('useCardImageUrls', () => {
  it('prefers the owner photo', async () => {
    const card = { ...pickedCard, photo: photoCard.photo };
    await cardRepository.save(card);
    const loadingStates: boolean[] = [];
    const { result } = renderFeatureHook(() => {
      const images = useCardImageUrls(card);
      loadingStates.push(images.isLoading);
      return images;
    });
    expect(result.current.urls?.small).toContain('assets.tcgdex.net');

    await waitFor(() =>
      expect(result.current.urls?.small).toBe('https://files/photo-asset'),
    );
    expect(loadingStates).toContain(true);
    expect(result.current.isLoading).toBe(false);
  });

  it('has no image for other cards', () => {
    const { result } = renderFeatureHook(() => useCardImageUrls(null));

    expect(result.current).toEqual({ isLoading: false, urls: null });
  });
});
