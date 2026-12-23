import { act, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/binder/testing/renderFeature';

import { shareRepository } from '../data/shareRepository';
import { testToken } from '../testing/sharedFixture';
import { useShareLink } from './useShareLink';

afterEach(() => vi.restoreAllMocks());

describe('useShareLink', () => {
  it('creates a link, turns it off and on again', async () => {
    vi.spyOn(shareRepository, 'getStatus').mockResolvedValue('none');
    vi.spyOn(shareRepository, 'createToken').mockResolvedValue(testToken);
    const setActive = vi.spyOn(shareRepository, 'setActive').mockResolvedValue();
    const { result } = renderFeatureHook(() => useShareLink('binder'));
    await waitFor(() => expect(result.current.status).toBe('none'));
    expect(result.current.url).toBeNull();

    act(() => result.current.createLink());
    await waitFor(() => expect(result.current.status).toBe('on'));
    expect(result.current.url).toBe(`${window.location.origin}/share#${testToken}`);

    act(() => result.current.setActive(false));
    await waitFor(() => expect(result.current.status).toBe('off'));
    act(() => result.current.setActive(true));
    await waitFor(() => expect(result.current.status).toBe('on'));
    expect(setActive.mock.calls).toEqual([
      ['binder', false],
      ['binder', true],
    ]);
  });

  it('keeps the confirmed status when a change fails', async () => {
    vi.spyOn(shareRepository, 'getStatus').mockResolvedValue('on');
    vi.spyOn(shareRepository, 'setActive').mockRejectedValue(new Error('Offline'));
    const { result } = renderFeatureHook(() => useShareLink('binder'));
    await waitFor(() => expect(result.current.status).toBe('on'));

    act(() => result.current.setActive(false));

    await waitFor(() => expect(result.current.hasActionError).toBe(true));
    expect(result.current.status).toBe('on');
  });

  it('reports a status that cannot be loaded', async () => {
    vi.spyOn(shareRepository, 'getStatus').mockRejectedValue(new Error('Offline'));
    const { result } = renderFeatureHook(() => useShareLink('binder'));

    await waitFor(() => expect(result.current.hasLoadError).toBe(true));
    expect(result.current.status).toBeNull();
  });
});
