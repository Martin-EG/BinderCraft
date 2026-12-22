import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { useWorkspaceStore } from '../data/workspaceStore';
import { useLeafActions } from './useLeafActions';

const getLeafIds = () =>
  useWorkspaceStore.getState().session?.history.present.leaves.map(({ id }) => id);

beforeEach(() =>
  useWorkspaceStore.getState().open(buildBinder([{ back: [[0, 0, 'a']] }, {}])),
);

describe('useLeafActions', () => {
  it('adds a leaf and shows it', () => {
    const { result } = renderHook(() => useLeafActions());
    act(() => result.current.addLeaf());

    expect(result.current.leafCount).toBe(3);
    expect(useWorkspaceStore.getState().spreadIndex).toBe(2);
  });

  it('follows a moved leaf', () => {
    const { result } = renderHook(() => useLeafActions());
    act(() => result.current.moveLeaf(0, 1));

    expect(getLeafIds()).toEqual(['leaf-1', 'leaf-0']);
    expect(useWorkspaceStore.getState().spreadIndex).toBe(1);
  });

  it('detects content and removes the leaf', () => {
    const { result } = renderHook(() => useLeafActions());
    expect(result.current.hasContent(0)).toBe(true);
    expect(result.current.hasContent(1)).toBe(false);

    act(() => result.current.removeLeaf(0));
    expect(getLeafIds()).toEqual(['leaf-1']);
  });

  it('ignores indexes without a leaf', () => {
    const { result } = renderHook(() => useLeafActions());
    act(() => {
      result.current.moveLeaf(9, 1);
      result.current.removeLeaf(9);
    });

    expect(result.current.hasContent(9)).toBe(false);
    expect(getLeafIds()).toEqual(['leaf-0', 'leaf-1']);
  });
});
