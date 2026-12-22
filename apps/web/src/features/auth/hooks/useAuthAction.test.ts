import { AuthApiError } from '@supabase/supabase-js';
import { act, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/binder/testing/renderFeature';

import { useAuthAction } from './useAuthAction';

describe('useAuthAction', () => {
  it('reports success with the submitted values', async () => {
    const action = vi.fn<(values: string) => Promise<void>>().mockResolvedValue();
    const { result } = renderFeatureHook(() => useAuthAction(action));
    act(() => result.current.run('value'));

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.submitted).toBe('value');
    expect(result.current.errorCode).toBeNull();
  });

  it('exposes a readable error code', async () => {
    const error = new AuthApiError('Invalid', 400, 'invalid_credentials');
    const { result } = renderFeatureHook(() =>
      useAuthAction(async () => Promise.reject(error)),
    );
    act(() => result.current.run());

    await waitFor(() => expect(result.current.errorCode).toBe('credentials'));
  });
});
