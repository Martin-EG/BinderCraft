import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { usePlacementConflict } from './usePlacementConflict';

beforeEach(() => {
  const { activatePocket, open, select } = useWorkspaceStore.getState();
  open(buildBinder([{ front: [[0, 0, 'a']] }]));
  select({ kind: 'card', cardId: 'b' });
  activatePocket({ faceId: 'leaf-0-front', position: { row: 0, column: 0 } });
});

describe('usePlacementConflict', () => {
  it('confirms the pending replacement', () => {
    const { result } = renderHook(() => usePlacementConflict());
    expect(result.current.conflict?.kind).toBe('replace');

    act(() => result.current.confirm());
    expect(result.current.conflict).toBeNull();
  });

  it('cancels the pending replacement', () => {
    const { result } = renderHook(() => usePlacementConflict());
    act(() => result.current.cancel());

    expect(result.current.conflict).toBeNull();
  });
});
