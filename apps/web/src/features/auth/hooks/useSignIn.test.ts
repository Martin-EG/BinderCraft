import { act, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { authRepository } from '../data/authRepository';
import { navigateTo } from '../data/navigateTo';
import { useSignIn } from './useSignIn';

vi.mock('../data/navigateTo', () => ({ navigateTo: vi.fn() }));

const credentials = { email: 'collector@example.com', password: 'long-password' };

afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(navigateTo).mockClear();
});

describe('useSignIn', () => {
  it('continues to the requested page', async () => {
    vi.spyOn(authRepository, 'signIn').mockResolvedValue();
    const { result } = renderFeatureHook(() => useSignIn('/binders/1'));
    act(() => result.current.run(credentials));

    await waitFor(() => expect(navigateTo).toHaveBeenCalledExactlyOnceWith('/binders/1'));
    expect(authRepository.signIn).toHaveBeenCalledExactlyOnceWith(credentials);
  });

  it('ignores an unsafe destination', async () => {
    vi.spyOn(authRepository, 'signIn').mockResolvedValue();
    const { result } = renderFeatureHook(() => useSignIn('//evil.test'));
    act(() => result.current.run(credentials));

    await waitFor(() => expect(navigateTo).toHaveBeenCalledExactlyOnceWith('/'));
  });

  it('reports a failure without leaving the page', async () => {
    vi.spyOn(authRepository, 'signIn').mockRejectedValue(new Error('Offline'));
    const { result } = renderFeatureHook(() => useSignIn('/binders/1'));
    act(() => result.current.run(credentials));

    await waitFor(() => expect(result.current.errorCode).toBe('unknown'));
    expect(navigateTo).not.toHaveBeenCalled();
  });
});
