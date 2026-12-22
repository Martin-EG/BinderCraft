import { waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/binder/testing/renderFeature';

import { designRepository } from '../data/designRepository';
import { testDesign } from '../testing/designFixture';
import { useBinderArtwork } from './useBinderArtwork';

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('useBinderArtwork', () => {
  it('finds artwork by page', async () => {
    await designRepository.save({ ...testDesign, revision: 0 });
    const { result } = renderFeatureHook(() => useBinderArtwork('binder'));

    await waitFor(() =>
      expect(result.current.getArtworks(testDesign.faceId)[0]?.design).toEqual(
        testDesign,
      ),
    );
    expect(result.current.getArtworks('other')).toEqual([]);
  });

  it('reports a failure', async () => {
    vi.spyOn(designRepository, 'list').mockRejectedValue(new Error('Offline'));
    const { result } = renderFeatureHook(() => useBinderArtwork('binder'));

    await waitFor(() => expect(result.current.hasError).toBe(true));
  });
});
