import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { artworkStorage } from '@features/images/data/artworkStorage';
import { createTestImage } from '@features/images/testing/createTestImage';

import { artworkUploads } from './artworkUploads';

const listAssets = () => JSON.parse(localStorage.getItem('cloud:assets') ?? '[]');

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('artworkUploads', () => {
  it('uploads each file once until it is discarded', async () => {
    const image = createTestImage();
    const assetId = await artworkUploads.upload(image);
    expect(await artworkUploads.upload(image)).toBe(assetId);
    expect(listAssets()).toEqual([assetId]);

    await artworkUploads.discard(image.file);
    expect(listAssets()).toEqual([]);
    expect(await artworkUploads.upload(image)).not.toBe(assetId);
  });

  it('uploads an image again after its stored file was deleted', async () => {
    const image = createTestImage();
    const assetId = await artworkUploads.upload(image);
    await artworkUploads.deleteAsset(assetId);
    const newId = await artworkUploads.upload(image);

    expect(newId).not.toBe(assetId);
    expect(listAssets()).toEqual([newId]);
  });

  it('reuses an image that is already stored', async () => {
    const image = createTestImage();
    artworkUploads.register(image.file, 'stored');

    expect(await artworkUploads.upload(image)).toBe('stored');
    expect(listAssets()).toEqual([]);
  });

  it('cleans up a partial upload', async () => {
    vi.spyOn(artworkStorage, 'upload').mockRejectedValue(new Error('Offline'));
    const remove = vi.spyOn(artworkStorage, 'remove');

    await expect(artworkUploads.upload(createTestImage())).rejects.toThrow('Offline');
    expect(remove).toHaveBeenCalledOnce();
  });

  it('ignores files that were never uploaded', async () => {
    const remove = vi.spyOn(artworkStorage, 'remove');
    await artworkUploads.discard(createTestImage().file);

    expect(remove).not.toHaveBeenCalled();
  });
});
