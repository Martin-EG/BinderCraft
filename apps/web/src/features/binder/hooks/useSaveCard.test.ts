import { act, waitFor } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';

import { useCards } from '@features/cards/hooks/useCards';
import { renderWithCardsHook } from '@features/cards/testing/renderWithCards';

import { useSaveCard } from './useSaveCard';

beforeEach(() => localStorage.clear());

it('refreshes the card list after saving', async () => {
  const { result } = renderWithCardsHook(() => ({
    cards: useCards(),
    save: useSaveCard(),
  }));
  await waitFor(() => expect(result.current.cards.isSuccess).toBe(true));
  const details = { collectorNumber: '1', game: '', name: 'Mine', setName: 'Set' };
  await act(() =>
    result.current.save.mutateAsync({
      card: null,
      details,
      id: 'mine',
      photo: { type: 'keep' },
    }),
  );

  await waitFor(() => expect(result.current.cards.data?.[0]).toMatchObject(details));
});
