import { act, fireEvent, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { useHistoryControls } from './useHistoryControls';

beforeEach(() => {
  useWorkspaceStore.getState().open(buildBinder());
  useWorkspaceStore
    .getState()
    .execute({ type: 'moveLeaf', leafId: 'leaf-0', toIndex: 1 });
});

describe('useHistoryControls', () => {
  it('exposes available history actions', () => {
    const { result } = renderHook(() => useHistoryControls());
    expect(result.current).toMatchObject({ canUndo: true, canRedo: false });

    act(() => result.current.undo());
    expect(result.current).toMatchObject({ canUndo: false, canRedo: true });
  });

  it('supports keyboard shortcuts', () => {
    const { result } = renderHook(() => useHistoryControls());

    fireEvent.keyDown(window, { key: 'z', metaKey: true });
    expect(result.current.canRedo).toBe(true);

    fireEvent.keyDown(window, { key: 'Z', ctrlKey: true, shiftKey: true });
    expect(result.current.canRedo).toBe(false);
  });

  it('leaves text editing undo to the browser', () => {
    const { result } = renderHook(() => useHistoryControls());
    const input = document.createElement('input');
    document.body.append(input);

    fireEvent.keyDown(input, { key: 'z', metaKey: true });
    input.remove();

    expect(result.current.canUndo).toBe(true);
  });
});
