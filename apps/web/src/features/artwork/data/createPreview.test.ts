import { loadImage } from '@napi-rs/canvas';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createSplitCanvas } from '../testing/createSplitCanvas';
import { createPreview } from './createPreview';

const readSize = async (blob: Blob) => {
  const image = await loadImage(new Uint8Array(await blob.arrayBuffer()));
  return [image.width, image.height];
};

afterEach(() => vi.restoreAllMocks());

describe('createPreview', () => {
  it('limits the longest edge without stretching', async () => {
    const preview = await createPreview(createSplitCanvas(3200, 800, ['red', 'blue']));

    expect(preview.type).toBe('image/jpeg');
    expect(await readSize(preview)).toEqual([1600, 400]);
  });

  it('never enlarges a small image', async () => {
    expect(
      await readSize(await createPreview(createSplitCanvas(30, 20, ['red']))),
    ).toEqual([30, 20]);
  });

  it('fails when the browser cannot encode', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((callback) =>
      callback(null),
    );

    await expect(createPreview(createSplitCanvas(3, 2, ['red']))).rejects.toThrow(
      'encoding failed',
    );
  });
});
