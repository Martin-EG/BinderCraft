import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { testDesign, testLayer } from '../testing/designFixture';
import { artworkStorage } from './artworkStorage';
import { copyDesignAssets } from './copyDesignAssets';

const layered = {
  ...testDesign,
  layers: [testLayer, { ...testLayer, id: 'copy' }],
};

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('copyDesignAssets', () => {
  it('copies each image once and the flattened preview', async () => {
    const copy = vi.spyOn(artworkStorage, 'copy');
    const copyPreview = vi.spyOn(artworkStorage, 'copyPreview');
    const design = await copyDesignAssets(layered);
    const [first, second] = design.layers ?? [];

    expect(copy).toHaveBeenCalledExactlyOnceWith('image', first?.assetId);
    expect(copyPreview).toHaveBeenCalledExactlyOnceWith('asset', design.assetId);
    expect(second?.assetId).toBe(first?.assetId);
    expect(first?.assetId).not.toBe('image');
  });

  it('copies a design saved before layers', async () => {
    const copy = vi.spyOn(artworkStorage, 'copy');
    const design = await copyDesignAssets(testDesign);

    expect(copy).toHaveBeenCalledExactlyOnceWith('asset', design.assetId);
    expect(design.layers).toBeNull();
  });

  it('removes partial copies after a failure', async () => {
    vi.spyOn(artworkStorage, 'copy').mockRejectedValue(new Error('Offline'));

    await expect(copyDesignAssets(layered)).rejects.toThrow('Offline');
    expect(localStorage.getItem('cloud:assets')).toBe('[]');
  });
});
