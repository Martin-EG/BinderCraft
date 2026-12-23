import { act, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { authRepository } from '../data/authRepository';
import { navigateTo } from '../data/navigateTo';
import { useSignOut } from './useSignOut';

vi.mock('../data/navigateTo', () => ({ navigateTo: vi.fn() }));

afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(navigateTo).mockClear();
});

describe('useSignOut', () => {
  it('ends the session and opens the sign-in page', async () => {
    vi.spyOn(authRepository, 'signOut').mockResolvedValue();
    const { result } = renderFeatureHook(() => useSignOut());
    act(() => result.current.run());

    await waitFor(() => expect(navigateTo).toHaveBeenCalledExactlyOnceWith('/login'));
    expect(authRepository.signOut).toHaveBeenCalledOnce();
  });

  it('reports a failure without leaving the page', async () => {
    vi.spyOn(authRepository, 'signOut').mockRejectedValue(new Error('Offline'));
    const { result } = renderFeatureHook(() => useSignOut());
    act(() => result.current.run());

    await waitFor(() => expect(result.current.errorCode).toBe('unknown'));
    expect(navigateTo).not.toHaveBeenCalled();
  });
});
