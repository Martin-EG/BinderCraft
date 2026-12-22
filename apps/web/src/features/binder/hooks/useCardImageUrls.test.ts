import { waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { cardRepository } from '../data/cardRepository';
import { photoCard } from '../testing/photoCard';
import { pickedCard } from '../testing/pickedCard';
import { renderFeatureHook } from '../testing/renderFeature';
import { useCardImageUrls } from './useCardImageUrls';

beforeEach(() => localStorage.clear());

describe('useCardImageUrls', () => {
  it('prefers the owner photo', async () => {
    const card = { ...pickedCard, photo: photoCard.photo };
    await cardRepository.save(card);
    const { result } = renderFeatureHook(() => useCardImageUrls(card));
    expect(result.current?.small).toContain('assets.tcgdex.net');

    await waitFor(() => expect(result.current?.small).toBe('https://files/photo-asset'));
  });

  it('has no image for other cards', () => {
    const { result } = renderFeatureHook(() => useCardImageUrls(null));

    expect(result.current).toBeNull();
  });
});
