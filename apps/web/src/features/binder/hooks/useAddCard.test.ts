import { beforeEach, describe, expect, it } from 'vitest';

import { cardRepository } from '../data/cardRepository';
import { renderFeatureHook } from '../testing/renderFeature';
import { useAddCard } from './useAddCard';

beforeEach(() => localStorage.clear());

describe('useAddCard', () => {
  it('saves a card with a generated identity', async () => {
    const { result } = renderFeatureHook(() => useAddCard());
    const card = await result.current.mutateAsync({
      name: 'Mine',
      setName: 'Set',
      collectorNumber: '1',
    });

    expect(card.id).not.toBe('');
    expect((await cardRepository.list())[0]).toEqual(card);
  });
});
