import { act, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { cardRepository } from '../data/cardRepository';
import { usePickedCardStore } from '../data/pickedCardStore';
import { photoCard } from '../testing/photoCard';
import { pickedCard } from '../testing/pickedCard';
import { useLoadedCollection } from './useLoadedCollection';

beforeEach(() => {
  localStorage.clear();
  usePickedCardStore.setState({ cards: [], savedIds: [] });
});
afterEach(() => vi.restoreAllMocks());

describe('useLoadedCollection', () => {
  it('waits for a request and then offers cards, index and photos', async () => {
    await cardRepository.save(photoCard);
    const { result } = renderFeatureHook(() => useLoadedCollection());
    expect(result.current).toMatchObject({ cards: undefined, isPending: true });
    expect(result.current.cardsById.get('sample-1')?.name).toBe('Mossfang');

    act(() => result.current.requestCards());
    await waitFor(() =>
      expect(result.current.photoUrls).toEqual({
        'photo-asset': 'https://files/photo-asset',
      }),
    );
    expect(result.current).toMatchObject({ cards: [photoCard], isSuccess: true });
    expect(result.current.cardsById.get(photoCard.id)).toEqual(photoCard);
  });

  it('prefers saved cards over picked ones and lists picks once they are saved', async () => {
    const renamed = { ...photoCard, name: 'Old name' };
    await cardRepository.save(photoCard);
    usePickedCardStore.setState({ cards: [renamed, pickedCard] });
    const { result } = renderFeatureHook(() => useLoadedCollection());
    act(() => result.current.requestCards());
    await waitFor(() => expect(result.current.cards).toEqual([photoCard]));
    expect(result.current.cardsById.get(photoCard.id)?.name).toBe('Snapshot');
    expect(result.current.cardsById.get(pickedCard.id)).toEqual(pickedCard);

    act(() => usePickedCardStore.getState().markSaved(pickedCard.id));
    expect(result.current.cards).toEqual([pickedCard, photoCard]);
  });

  it('reports cards that cannot be loaded', async () => {
    vi.spyOn(cardRepository, 'list').mockRejectedValue(new Error('Offline'));
    const { result } = renderFeatureHook(() => useLoadedCollection());
    act(() => result.current.requestCards());

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
