import { act, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { authRepository } from '../data/authRepository';
import { navigateTo } from '../data/navigateTo';
import { useSignUp } from './useSignUp';

vi.mock('../data/navigateTo', () => ({ navigateTo: vi.fn() }));

const credentials = { email: 'collector@example.com', password: 'long-password' };

afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(navigateTo).mockClear();
});

describe('useSignUp', () => {
  it('opens the app when the account is ready', async () => {
    vi.spyOn(authRepository, 'signUp').mockResolvedValue({ isSignedIn: true });
    const { result } = renderFeatureHook(() => useSignUp());
    act(() => result.current.run(credentials));

    await waitFor(() => expect(navigateTo).toHaveBeenCalledExactlyOnceWith('/'));
    expect(authRepository.signUp).toHaveBeenCalledExactlyOnceWith(credentials);
  });

  it('waits for the email confirmation', async () => {
    vi.spyOn(authRepository, 'signUp').mockResolvedValue({ isSignedIn: false });
    const { result } = renderFeatureHook(() => useSignUp());
    act(() => result.current.run(credentials));

    await waitFor(() => expect(result.current.result).toEqual({ isSignedIn: false }));
    expect(navigateTo).not.toHaveBeenCalled();
  });

  it('reports a failure without leaving the page', async () => {
    vi.spyOn(authRepository, 'signUp').mockRejectedValue(new Error('Offline'));
    const { result } = renderFeatureHook(() => useSignUp());
    act(() => result.current.run(credentials));

    await waitFor(() => expect(result.current.errorCode).toBe('unknown'));
    expect(navigateTo).not.toHaveBeenCalled();
  });
});
