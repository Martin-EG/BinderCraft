import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { isWebGlAvailable } from '../data/isWebGlAvailable';
import { useBinderView } from './useBinderView';

vi.mock('../data/isWebGlAvailable', () => ({ isWebGlAvailable: vi.fn() }));

beforeEach(() => {
  useWorkspaceStore.getState().close();
  vi.mocked(isWebGlAvailable).mockReturnValue(true);
});

describe('useBinderView', () => {
  it('starts flat and switches on request', () => {
    const { result } = renderHook(() => useBinderView());
    expect(result.current.view).toBe('flat');

    act(() => result.current.changeView('spatial'));
    expect(result.current).toMatchObject({ hasFailed: false, view: 'spatial' });
  });

  it('stays flat without WebGL', () => {
    vi.mocked(isWebGlAvailable).mockReturnValue(false);
    const { result } = renderHook(() => useBinderView());
    act(() => result.current.changeView('spatial'));

    expect(result.current).toMatchObject({ hasFailed: true, view: 'flat' });
  });

  it('returns to flat after a failure and allows another attempt', () => {
    const { result } = renderHook(() => useBinderView());
    act(() => result.current.changeView('spatial'));
    act(() => result.current.reportFailure());
    expect(result.current).toMatchObject({ hasFailed: true, view: 'flat' });

    act(() => result.current.changeView('spatial'));
    expect(result.current).toMatchObject({ hasFailed: false, view: 'spatial' });
  });
});
