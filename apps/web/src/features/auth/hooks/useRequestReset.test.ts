import { act, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/binder/testing/renderFeature';

import { authRepository } from '../data/authRepository';
import { useRequestReset } from './useRequestReset';

const credentials = { email: 'collector@example.com', password: 'long-password' };

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useRequestReset', () => {
  it('sends the submitted email', async () => {
    vi.spyOn(authRepository, 'requestReset').mockResolvedValue();
    const { result } = renderFeatureHook(() => useRequestReset());
    act(() => result.current.run(credentials));

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(vi.mocked(authRepository.requestReset).mock.calls[0]?.[0]).toEqual(
      credentials,
    );
    expect(result.current.submitted).toEqual(credentials);
  });

  it('reports a failure', async () => {
    vi.spyOn(authRepository, 'requestReset').mockRejectedValue(new Error('Offline'));
    const { result } = renderFeatureHook(() => useRequestReset());
    act(() => result.current.run(credentials));

    await waitFor(() => expect(result.current.errorCode).toBe('unknown'));
  });
});
