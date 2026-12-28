import { act, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { navigateTo } from '@features/auth/data/navigateTo';
import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { deleteAccount } from '../data/deleteAccount';
import { useDeleteAccount } from './useDeleteAccount';

vi.mock('@features/auth/data/navigateTo', () => ({ navigateTo: vi.fn() }));
vi.mock('../data/deleteAccount', () => ({ deleteAccount: vi.fn() }));

beforeEach(() => vi.clearAllMocks());

describe('useDeleteAccount', () => {
  it('leaves for the sign-in page after the deletion', async () => {
    const { result } = renderFeatureHook(() => useDeleteAccount());
    act(() => result.current.run('secret'));

    await waitFor(() =>
      expect(navigateTo).toHaveBeenCalledExactlyOnceWith('/login?account=deleted'),
    );
    expect(deleteAccount).toHaveBeenCalledExactlyOnceWith('secret');
  });

  it('stays on the page after a failure', async () => {
    vi.mocked(deleteAccount).mockRejectedValueOnce(new Error('Offline'));
    const { result } = renderFeatureHook(() => useDeleteAccount());
    act(() => result.current.run('secret'));

    await waitFor(() => expect(result.current.errorCode).toBe('unknown'));
    expect(navigateTo).not.toHaveBeenCalled();
  });
});
