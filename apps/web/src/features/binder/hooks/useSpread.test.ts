import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { useWorkspaceStore } from '../data/workspaceStore';
import { useSpread } from './useSpread';

beforeEach(() => useWorkspaceStore.getState().open(buildBinder()));

describe('useSpread', () => {
  it('maps visible faces to their physical leaves', () => {
    const { result } = renderHook(() => useSpread());
    expect(result.current).toMatchObject({ index: 0, total: 3, left: { face: null } });

    act(() => result.current.goToSpread(1));

    expect(result.current.left).toMatchObject({
      face: { id: 'leaf-0-back' },
      leafIndex: 0,
    });
    expect(result.current.right).toMatchObject({
      face: { id: 'leaf-1-front' },
      leafIndex: 1,
    });
  });
});
