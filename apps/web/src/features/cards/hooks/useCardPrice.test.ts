import { act, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { catalogPrinting } from '@features/catalog/testing/catalogFixture';
import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { usePickedCardStore } from '../data/pickedCardStore';
import { pickedCard } from '../testing/pickedCard';
import { useCardPrice } from './useCardPrice';

beforeEach(() => {
  localStorage.clear();
  usePickedCardStore.setState({ cards: [], savedIds: [] });
});

describe('useCardPrice', () => {
  it('loads the catalog price of a card in its own currency', async () => {
    act(() => usePickedCardStore.getState().add(pickedCard));
    const { result } = renderFeatureHook(() => useCardPrice(pickedCard.id));

    expect(result.current).toBeNull();
    await waitFor(() => expect(result.current).toBe('$12.00 (TCGplayer)'));
  });

  it('has no price for cards without a catalog reference or a listed price', async () => {
    act(() =>
      usePickedCardStore.getState().add({
        ...catalogPrinting,
        catalog: { ...catalogPrinting.catalog, cardId: 'unpriced' },
        id: 'unpriced',
      }),
    );
    const unpriced = renderFeatureHook(() => useCardPrice('unpriced'));
    const sample = renderFeatureHook(() => useCardPrice('sample-1'));

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(unpriced.result.current).toBeNull();
    expect(sample.result.current).toBeNull();
  });
});
