import { waitFor } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { cardRepository } from '../data/cardRepository';
import { usePickedCardStore } from '../data/pickedCardStore';
import { photoCard } from '../testing/photoCard';
import { pickedCard } from '../testing/pickedCard';
import { useCardLookup } from './useCardLookup';

beforeEach(() => {
  localStorage.clear();
  usePickedCardStore.setState({ cards: [pickedCard], savedIds: [] });
});

it('finds stored, unsaved and older sample cards', async () => {
  await cardRepository.save(photoCard);
  const { result } = renderFeatureHook(() => useCardLookup());

  expect(result.current('picked')).toEqual(pickedCard);
  expect(result.current('sample-1')?.name).toBe('Mossfang');
  await waitFor(() => expect(result.current(photoCard.id)?.name).toBe('Snapshot'));
  expect(result.current('missing')).toBeNull();
});
