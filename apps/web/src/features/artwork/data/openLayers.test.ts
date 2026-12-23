import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createImageFile } from '@features/images/testing/createImageFile';

import { createTextLayer } from '../testing/createTextLayer';
import { testLayer } from '../testing/designFixture';
import { listImageLayers } from './listImageLayers';
import { openLayers } from './openLayers';

const close = vi.fn();
const layers = [testLayer, { ...testLayer, id: 'copy', x: 10 }];

beforeEach(() => {
  close.mockReset();
  vi.stubGlobal('createImageBitmap', async () => ({ close, height: 1, width: 1 }));
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:art');
  vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();
});

describe('openLayers', () => {
  it('shares one decoded image between layers', async () => {
    const text = createTextLayer();
    const opened = await openLayers({
      layers: [...layers, text],
      originals: { image: createImageFile() },
    });
    const [first, second] = listImageLayers(opened.layers);

    expect(first?.image).toBe(second?.image);
    expect(opened.layers[2]).toBe(text);
    expect(opened.layers[1]).toMatchObject({ id: 'copy', name: 'art.png', x: 10 });
    expect(opened.layers[1]).not.toHaveProperty('assetId');
    opened.release();
    expect(close).toHaveBeenCalledOnce();
  });

  it('frees decoded images when another one is damaged or missing', async () => {
    const damaged = new File(['text'], 'notes.txt');
    await expect(
      openLayers({ layers, originals: { image: createImageFile(), other: damaged } }),
    ).rejects.toThrow();
    await expect(
      openLayers({ layers, originals: { other: createImageFile() } }),
    ).rejects.toThrow('missing');

    expect(close).toHaveBeenCalledTimes(2);
  });
});
