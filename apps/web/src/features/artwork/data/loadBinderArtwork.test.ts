import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { artworkStorage } from '@features/images/data/artworkStorage';

import { testDesign } from '../testing/designFixture';
import { designRepository } from './designRepository';
import { loadBinderArtwork } from './loadBinderArtwork';

beforeEach(async () => {
  localStorage.clear();
  await designRepository.save({ ...testDesign, revision: 0 });
});
afterEach(() => vi.restoreAllMocks());

describe('loadBinderArtwork', () => {
  it('pairs each design with its preview', async () => {
    expect(await loadBinderArtwork('binder')).toEqual([
      { design: testDesign, previewUrl: 'https://files/asset' },
    ]);
  });

  it('reports a missing preview', async () => {
    vi.spyOn(artworkStorage, 'getPreviewUrls').mockResolvedValue({});

    await expect(loadBinderArtwork('binder')).rejects.toThrow('missing');
  });
});
