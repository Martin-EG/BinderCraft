import { waitFor } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';

import { designRepository } from '@features/artwork/data/designRepository';
import { cardRepository } from '@features/cards/data/cardRepository';
import { renderWithCardsHook } from '@features/cards/testing/renderWithCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { testShared } from '../testing/sharedFixture';
import { useVisibleItems } from './useVisibleItems';

beforeEach(() => localStorage.clear());

it('counts what the open binder shows', async () => {
  const [card] = testShared.cards;
  const [design] = testShared.designs;
  if (!card || !design) throw new Error('Expected shared content');
  await cardRepository.save(card);
  await designRepository.save({ ...design, revision: 0 });
  useWorkspaceStore.getState().open(testShared.binder);
  const { result } = renderWithCardsHook(() => useVisibleItems());

  await waitFor(() =>
    expect(result.current).toEqual({ artworks: 1, cards: 1, photos: 1 }),
  );
});
