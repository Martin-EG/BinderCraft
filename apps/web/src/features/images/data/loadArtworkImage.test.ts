import { afterEach, describe, expect, it, vi } from 'vitest';

import { createImageFile } from '../testing/createImageFile';
import { loadArtworkImage } from './loadArtworkImage';

const stubDecoder = (decode: () => Promise<unknown>) =>
  vi.stubGlobal('createImageBitmap', vi.fn(decode));

afterEach(() => {
  Reflect.deleteProperty(globalThis, 'createImageBitmap');
});

describe('loadArtworkImage', () => {
  it('decodes a supported image', async () => {
    const bitmap = { width: 10, height: 10 };
    stubDecoder(async () => bitmap);

    expect(await loadArtworkImage(createImageFile())).toBe(bitmap);
  });

  it('checks content instead of the declared type', async () => {
    const file = new File(['<svg></svg>'], 'art.png', { type: 'image/png' });

    await expect(loadArtworkImage(file)).rejects.toMatchObject({ code: 'type' });
  });

  it('rejects oversized files before reading them', async () => {
    const file = createImageFile();
    Object.defineProperty(file, 'size', { value: 31 * 1024 * 1024 });

    await expect(loadArtworkImage(file)).rejects.toMatchObject({ code: 'size' });
  });

  it('releases images with too many pixels', async () => {
    const close = vi.fn();
    stubDecoder(async () => ({ width: 10_000, height: 10_000, close }));

    await expect(loadArtworkImage(createImageFile())).rejects.toMatchObject({
      code: 'size',
    });
    expect(close).toHaveBeenCalledOnce();
  });

  it('reports damaged images', async () => {
    stubDecoder(async () => Promise.reject(new Error('Decode failed')));

    await expect(loadArtworkImage(createImageFile())).rejects.toMatchObject({
      code: 'damaged',
    });
  });
});
