import { act, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { catalogPrinting } from '@features/catalog/testing/catalogFixture';

import { cardRepository } from '../data/cardRepository';
import { usePickedCardStore } from '../data/pickedCardStore';
import { useWorkspaceStore } from '../data/workspaceStore';
import { pickedCard } from '../testing/pickedCard';
import { renderFeatureHook } from '../testing/renderFeature';
import { useCards } from './useCards';
import { useCatalogPick } from './useCatalogPick';

beforeEach(() => {
  localStorage.clear();
  usePickedCardStore.setState({ cards: [], savedIds: [] });
  useWorkspaceStore.getState().open(buildBinder());
});

describe('useCatalogPick', () => {
  it('reuses one card when the same printing is picked again', () => {
    const { result } = renderFeatureHook(() => useCatalogPick());
    act(() => result.current.pick(catalogPrinting));
    expect(result.current.isPicked(catalogPrinting)).toBe(true);

    act(() => result.current.clear());
    expect(result.current.isPicked(catalogPrinting)).toBe(false);
    act(() => result.current.pick(catalogPrinting));
    expect(usePickedCardStore.getState().cards).toHaveLength(1);
  });

  it('reuses a card that the account already has', async () => {
    await cardRepository.save(pickedCard);
    const { result } = renderFeatureHook(() => ({
      cards: useCards(),
      ...useCatalogPick(),
    }));
    await waitFor(() => expect(result.current.cards.isSuccess).toBe(true));
    act(() => result.current.pick(catalogPrinting));

    expect(useWorkspaceStore.getState().selection).toEqual({
      kind: 'card',
      cardId: 'picked',
    });
    expect(usePickedCardStore.getState().cards).toEqual([]);
  });
});
