import { act, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { authRepository } from '../data/authRepository';
import { navigateTo } from '../data/navigateTo';
import { useUpdatePassword } from './useUpdatePassword';

vi.mock('../data/navigateTo', () => ({ navigateTo: vi.fn() }));

const credentials = { email: 'collector@example.com', password: 'long-password' };

afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(navigateTo).mockClear();
});

describe('useUpdatePassword', () => {
  it('opens the library after saving', async () => {
    vi.spyOn(authRepository, 'updatePassword').mockResolvedValue();
    const { result } = renderFeatureHook(() => useUpdatePassword());
    act(() => result.current.run(credentials));

    await waitFor(() => expect(navigateTo).toHaveBeenCalledExactlyOnceWith('/binders'));
    expect(authRepository.updatePassword).toHaveBeenCalledExactlyOnceWith(credentials);
  });

  it('reports a failure without leaving the page', async () => {
    vi.spyOn(authRepository, 'updatePassword').mockRejectedValue(new Error('Offline'));
    const { result } = renderFeatureHook(() => useUpdatePassword());
    act(() => result.current.run(credentials));

    await waitFor(() => expect(result.current.errorCode).toBe('unknown'));
    expect(navigateTo).not.toHaveBeenCalled();
  });
});
