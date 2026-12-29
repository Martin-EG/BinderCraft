import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { useWorkspaceStore } from '../data/workspaceStore';
import { usePlacementSelection } from './usePlacementSelection';

const address = { faceId: 'leaf-0-front', position: { row: 0, column: 0 } };

beforeEach(() =>
  useWorkspaceStore.getState().open(buildBinder([{ front: [[0, 0, 'a']] }])),
);

describe('usePlacementSelection', () => {
  it('exposes and removes a placed card', () => {
    const { result } = renderHook(() => usePlacementSelection());
    act(() => result.current.activatePocket(address));
    expect(result.current).toMatchObject({
      placedCardId: 'a',
      selectedAddress: address,
      selectedAddresses: [address],
      selectedCardId: null,
    });

    act(() => result.current.removeSelected());
    expect(
      useWorkspaceStore.getState().session?.history.present.leaves[0]?.front.placements,
    ).toEqual([]);
  });

  it('exposes and clears a card from the picker', () => {
    const { result } = renderHook(() => usePlacementSelection());
    act(() => result.current.select({ kind: 'card', cardId: 'b' }));
    act(() => result.current.removeSelected());
    expect(result.current).toMatchObject({ placedCardId: null, selectedCardId: 'b' });

    act(() => result.current.clear());
    expect(result.current.selectedCardId).toBeNull();
  });
});
