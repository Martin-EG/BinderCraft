import { beforeEach, describe, expect, it } from 'vitest';

import { createSplitCanvas } from '@features/images/testing/createSplitCanvas';

import { createFillLayer } from '../testing/createFillLayer';
import { createTextLayer } from '../testing/createTextLayer';
import type { RenderedLayer } from '../types/layer';
import { drawLayer } from './drawLayer';
import { NO_MASK } from './maskOptions';

const artboard = { height: 100, width: 200 };
let context: CanvasRenderingContext2D;

const readPixel = (x: number, y: number) => [...context.getImageData(x, y, 1, 1).data];
const countRed = (x: number, width: number) =>
  context
    .getImageData(x, 0, width, 100)
    .data.filter((value, index) => index % 4 === 0 && value > 0).length;

beforeEach(() => {
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 100;
  const created = canvas.getContext('2d');
  if (!created) throw new Error('Expected a canvas');
  context = created;
});

describe('drawLayer', () => {
  it('fills the whole area with a color', () => {
    drawLayer(context, createFillLayer({ rotation: 45, scale: 10 }), artboard);

    expect(readPixel(0, 0)).toEqual([0, 0, 255, 255]);
    expect(readPixel(199, 99)).toEqual([0, 0, 255, 255]);
  });

  it('places text on its side of the area', () => {
    drawLayer(context, createTextLayer({ x: 75 }), artboard);

    expect(countRed(0, 100)).toBe(0);
    expect(countRed(100, 100)).toBeGreaterThan(50);
  });

  it('places an image and restores the canvas', () => {
    const image: RenderedLayer = {
      ...NO_MASK,
      image: { source: createSplitCanvas(200, 100, ['red']) },
      kind: 'image',
      opacity: 100,
      pockets: null,
      rotation: 0,
      scale: 50,
      x: 25,
      y: 50,
    };
    drawLayer(context, { ...image, opacity: 0 }, artboard);
    expect(readPixel(50, 50)[3]).toBe(0);
    drawLayer(context, image, artboard);

    expect(readPixel(50, 50)).toEqual([255, 0, 0, 255]);
    expect(readPixel(150, 50)[3]).toBe(0);
    expect(context.globalAlpha).toBe(1);
  });
});
