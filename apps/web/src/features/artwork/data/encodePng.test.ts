import { loadImage } from '@napi-rs/canvas';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { readPngSize } from '@bindercraft/print';
import { createSplitCanvas } from '@features/images/testing/createSplitCanvas';

import { encodePng } from './encodePng';

const master = createSplitCanvas(20, 10, ['rgb(255, 0, 0)', 'rgb(0, 0, 255)']);
const right = { left: 10, top: 0, right: 20, bottom: 10 };

afterEach(() => vi.restoreAllMocks());

describe('encodePng', () => {
  it('crops exact pixels without resizing', async () => {
    const png = await encodePng(master, right, 300);
    const decoded = createSplitCanvas(10, 10, ['white']);
    const context = decoded.getContext('2d');
    context?.drawImage((await loadImage(png)) as unknown as CanvasImageSource, 0, 0);
    const pixels = context?.getImageData(0, 0, 10, 10).data ?? [];

    expect(readPngSize(png)).toEqual({ width: 10, height: 10 });
    expect([...pixels.slice(0, 4)]).toEqual([0, 0, 255, 255]);
    expect([...pixels.slice(-4)]).toEqual([0, 0, 255, 255]);
  });

  it('fails when the browser cannot encode', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((callback) =>
      callback(null),
    );

    await expect(encodePng(master, right, 300)).rejects.toThrow('encoding failed');
  });
});
