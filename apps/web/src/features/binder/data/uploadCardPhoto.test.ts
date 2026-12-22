import { afterEach, describe, expect, it, vi } from 'vitest';

import { artworkStorage } from '@features/artwork/data/artworkStorage';
import { createTestImage } from '@features/artwork/testing/createTestImage';

import { uploadCardPhoto } from './uploadCardPhoto';

const framing = { zoom: 100, horizontal: 50, vertical: 50 };

afterEach(() => vi.restoreAllMocks());

describe('uploadCardPhoto', () => {
  it('uploads the original and its crop once per framing', async () => {
    const upload = vi.spyOn(artworkStorage, 'upload');
    const image = createTestImage();
    const photo = await uploadCardPhoto(image, framing);

    expect(upload.mock.lastCall?.[1]).toMatchObject({
      original: image.file,
      preview: { type: 'image/jpeg' },
    });
    expect(await uploadCardPhoto(image, { ...framing })).toBe(photo);
    expect(upload).toHaveBeenCalledOnce();

    const changed = await uploadCardPhoto(image, { ...framing, zoom: 200 });
    expect(changed.assetId).not.toBe(photo.assetId);
  });

  it('cleans up a partial upload', async () => {
    vi.spyOn(artworkStorage, 'upload').mockRejectedValue(new Error('Offline'));
    const remove = vi.spyOn(artworkStorage, 'remove');

    await expect(uploadCardPhoto(createTestImage(), framing)).rejects.toThrow('Offline');
    expect(remove).toHaveBeenCalledOnce();
  });
});
