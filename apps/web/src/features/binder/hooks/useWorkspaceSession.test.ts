import { act, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderFeatureHook } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { binderRepository } from '../data/binderRepository';
import { useWorkspaceSession } from './useWorkspaceSession';

beforeEach(() => localStorage.clear());

describe('useWorkspaceSession', () => {
  it('opens a saved binder and closes it on unmount', async () => {
    await binderRepository.save({ ...buildBinder(), revision: 0 });
    const { result, unmount } = renderFeatureHook(() => useWorkspaceSession('binder'));

    expect(result.current.status).toBe('loading');
    await waitFor(() => expect(result.current.status).toBe('ready'));

    unmount();
    expect(useWorkspaceStore.getState().session).toBeNull();
  });

  it('reports missing and damaged binders', async () => {
    localStorage.setItem('cloud:bindercraft:binder:broken', '{');
    const missing = renderFeatureHook(() => useWorkspaceSession('missing'));
    const damaged = renderFeatureHook(() => useWorkspaceSession('broken'));

    await waitFor(() => expect(missing.result.current.status).toBe('missing'));
    await waitFor(() => expect(damaged.result.current.status).toBe('error'));
  });

  it('loads the latest version from another tab', async () => {
    const saved = await binderRepository.save({ ...buildBinder(), revision: 0 });
    const { result } = renderFeatureHook(() => useWorkspaceSession('binder'));
    await waitFor(() => expect(result.current.status).toBe('ready'));

    await binderRepository.save({ ...saved, name: 'Other tab' });
    await act(() => result.current.reload());

    expect(useWorkspaceStore.getState().session?.history.present.name).toBe('Other tab');
  });
});
