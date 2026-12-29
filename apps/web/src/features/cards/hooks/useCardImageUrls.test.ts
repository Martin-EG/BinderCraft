import { waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { cardRepository } from '../data/cardRepository';
import { photoCard } from '../testing/photoCard';
import { pickedCard } from '../testing/pickedCard';
import { renderWithCardsHook } from '../testing/renderWithCards';
import { useCardImageUrls } from './useCardImageUrls';

beforeEach(() => localStorage.clear());

describe('useCardImageUrls', () => {
  it('prefers the owner photo', async () => {
    const card = { ...pickedCard, photo: photoCard.photo };
    await cardRepository.save(card);
    const loadingStates: boolean[] = [];
    const { result } = renderWithCardsHook(() => {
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
    const { result } = renderWithCardsHook(() => useCardImageUrls(null));

    expect(result.current).toEqual({ isLoading: false, urls: null });
  });
});
