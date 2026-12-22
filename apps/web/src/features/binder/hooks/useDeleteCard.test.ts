import { act, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { CardInUseError } from '../data/CardInUseError';
import { cardRepository } from '../data/cardRepository';
import { sampleCards } from '../data/sampleCards';
import { photoCard } from '../testing/photoCard';
import { renderFeatureHook } from '../testing/renderFeature';
import { useCards } from './useCards';
import { useDeleteCard } from './useDeleteCard';

beforeEach(async () => {
  localStorage.clear();
  await cardRepository.save(photoCard);
});
afterEach(() => vi.restoreAllMocks());

it('tells a used card from other failures and then deletes it', async () => {
  vi.spyOn(cardRepository, 'remove')
    .mockRejectedValueOnce(new CardInUseError())
    .mockRejectedValueOnce(new Error('Offline'));
  const { result } = renderFeatureHook(() => ({ cards: useCards(), ...useDeleteCard() }));
  act(() => result.current.deleteCard(photoCard));
  await waitFor(() => expect(result.current.isInUse).toBe(true));

  act(() => result.current.deleteCard(photoCard));
  await waitFor(() => expect(result.current.isInUse).toBe(false));
  await waitFor(() => expect(result.current.hasError).toBe(true));

  act(() => result.current.deleteCard(photoCard));
  await waitFor(() => expect(result.current.cards.data).toEqual(sampleCards));
});
