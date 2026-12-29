import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { useWorkspaceStore } from '../data/workspaceStore';
import { useGroupSelection } from './useGroupSelection';

const position = { row: 0, column: 0 };

beforeEach(() =>
  useWorkspaceStore.getState().open(
    buildBinder([
      {
        back: [
          [0, 0, 'a'],
          [1, 1, 'b'],
        ],
      },
    ]),
  ),
);

describe('useGroupSelection', () => {
  it('starts with the selected card and grows to its page', () => {
    const { result } = renderHook(() => useGroupSelection());
    act(() =>
      useWorkspaceStore.getState().activatePocket({ faceId: 'leaf-0-back', position }),
    );
    expect(result.current).toMatchObject({ count: 0, isGroup: false });

    act(() => result.current.startGroup());
    expect(result.current).toMatchObject({
      count: 1,
      isGroup: true,
      page: { face: { side: 'back' }, leafIndex: 0 },
    });

    act(() => result.current.selectPage());
    expect(result.current.count).toBe(2);
  });

  it('does nothing without a selected card', () => {
    const { result } = renderHook(() => useGroupSelection());
    act(() => {
      result.current.startGroup();
      result.current.selectPage();
    });
    expect(useWorkspaceStore.getState().selection).toBeNull();
  });
});
