import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { useSaveRetry } from './useSaveRetry';

beforeEach(() => {
  localStorage.clear();
  useWorkspaceStore.getState().open({ ...buildBinder(), revision: 0 });
});

afterEach(() => vi.restoreAllMocks());

describe('useSaveRetry', () => {
  it('saves when the connection returns, only while mounted', async () => {
    const { unmount } = renderHook(() => useSaveRetry());
    useWorkspaceStore.setState({ saveStatus: 'error' });
    window.dispatchEvent(new Event('online'));
    await waitFor(() => expect(useWorkspaceStore.getState().saveStatus).toBe('saved'));

    unmount();
    useWorkspaceStore.setState({ saveStatus: 'error' });
    window.dispatchEvent(new Event('online'));

    expect(useWorkspaceStore.getState().saveStatus).toBe('error');
  });
});
