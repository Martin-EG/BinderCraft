import { describe, expect, it } from 'vitest';

import { createSplitCanvas } from '@features/images/testing/createSplitCanvas';

import type { RenderedImageLayer } from '../types/layer';
import type { MaskSettings } from '../types/mask';
import { drawImageLayer } from './drawImageLayer';
import { NO_MASK } from './maskOptions';

const RED = [255, 0, 0, 255];
const BLUE = [0, 0, 255, 255];

const draw = (mask: Partial<MaskSettings>) => {
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 100;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Expected a canvas');
  const layer: RenderedImageLayer = {
    ...NO_MASK,
    image: { source: createSplitCanvas(200, 100, ['red', 'blue']) },
    kind: 'image',
    opacity: 100,
    pockets: null,
    rotation: 0,
    scale: 100,
    x: 50,
    y: 50,
    ...mask,
  };
  context.translate(100, 50);
  drawImageLayer(context, layer, { height: 100, width: 200 });
  return (x: number, y: number) => [...context.getImageData(x, y, 1, 1).data];
};

describe('drawImageLayer', () => {
  it('draws the whole image without a mask', () => {
    const read = draw({});

    expect(read(2, 2)).toEqual(RED);
    expect(read(197, 97)).toEqual(BLUE);
  });

  it('cuts the image to its shape', () => {
    const read = draw({ mask: 'circle' });

    expect(read(60, 50)).toEqual(RED);
    expect(read(140, 50)).toEqual(BLUE);
    expect(read(53, 3)[3]).toBe(0);
    expect(read(20, 50)[3]).toBe(0);
  });

  it('shows the chosen part of the image', () => {
    const read = draw({ mask: 'square', maskX: 0 });

    expect(read(52, 50)).toEqual(RED);
    expect(read(147, 50)).toEqual(RED);
  });
});
