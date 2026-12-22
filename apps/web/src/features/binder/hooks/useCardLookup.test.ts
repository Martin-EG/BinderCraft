import { waitFor } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';

import { usePickedCardStore } from '../data/pickedCardStore';
import { pickedCard } from '../testing/pickedCard';
import { renderFeatureHook } from '../testing/renderFeature';
import { useCardLookup } from './useCardLookup';

beforeEach(() => {
  localStorage.clear();
  usePickedCardStore.setState({ cards: [pickedCard], savedIds: [] });
});

it('finds stored cards and cards that are not saved yet', async () => {
  const { result } = renderFeatureHook(() => useCardLookup());

  expect(result.current('picked')).toEqual(pickedCard);
  await waitFor(() => expect(result.current('sample-1')?.name).toBe('Mossfang'));
  expect(result.current('missing')).toBeNull();
});
