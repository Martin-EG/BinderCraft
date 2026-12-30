import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { useSaveStatus } from './useSaveStatus';

beforeEach(() => localStorage.clear());

describe('useSaveStatus', () => {
  it('retries a failed save', async () => {
    useWorkspaceStore.getState().open({ ...buildBinder(), revision: 0 });
    useWorkspaceStore.setState({ saveStatus: 'error' });
    const { result } = renderHook(() => useSaveStatus());
    expect(result.current.status).toBe('error');

    await act(() => result.current.retry());
    expect(result.current.status).toBe('saved');
  });

  it('does not claim an edit is saved before it is', () => {
    useWorkspaceStore.getState().open(buildBinder([{}, {}]));
    useWorkspaceStore
      .getState()
      .execute({ type: 'moveLeaf', leafId: 'leaf-0', toIndex: 1 });
    const { result } = renderHook(() => useSaveStatus());

    expect(result.current.status).toBe('saving');
  });
});
