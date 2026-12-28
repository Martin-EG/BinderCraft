import { describe, expect, it } from 'vitest';

import { createCropPlan } from '@bindercraft/geometry';
import { createSplitCanvas } from '@features/images/testing/createSplitCanvas';

import type { LayerSettings } from '../types/layer';
import { NO_MASK } from './maskOptions';
import { renderMaster } from './renderMaster';

const plan = createCropPlan({
  region: [
    { row: 0, column: 0 },
    { row: 0, column: 1 },
  ],
  reserved: [],
  trim: { width: 63.5, height: 88.9 },
  pitch: { x: 63.5, y: 88.9 },
  ppi: 300,
});
const readPixel = (canvas: HTMLCanvasElement, x: number, y = 500) => [
  ...(canvas.getContext('2d')?.getImageData(x, y, 1, 1).data ?? []),
];

const createLayer = (
  source: HTMLCanvasElement,
  settings: Partial<LayerSettings> = {},
) => ({
  ...NO_MASK,
  image: { source },
  kind: 'image' as const,
  pockets: null,
  opacity: 100,
  rotation: 0,
  scale: 100,
  x: 50,
  y: 50,
  ...settings,
});
const red = [255, 0, 0, 255];
const blue = [0, 0, 255, 255];
const white = [255, 255, 255, 255];
const base = createLayer(
  createSplitCanvas(1500, 1050, ['rgb(255, 0, 0)', 'rgb(0, 0, 255)']),
);

describe('renderMaster', () => {
  it('renders one composition at print resolution', () => {
    const master = renderMaster([base], plan);

    expect([master.width, master.height]).toEqual([1500, 1050]);
    expect(readPixel(master, 740)).toEqual(red);
    expect(readPixel(master, 760)).toEqual(blue);
  });

  it('applies size and position', () => {
    const master = renderMaster([{ ...base, scale: 50, x: 25 }], plan);

    expect(readPixel(master, 10)).toEqual(red);
    expect(readPixel(master, 740)).toEqual(blue);
    expect(readPixel(master, 760)).toEqual(white);
    expect(readPixel(master, 10, 100)).toEqual(white);
  });

  it('rotates around the center of the layer', () => {
    const master = renderMaster([{ ...base, rotation: 180 }], plan);

    expect(readPixel(master, 740)).toEqual(blue);
    expect(readPixel(master, 760)).toEqual(red);
  });

  it('draws later layers on top with their opacity', () => {
    const top = createLayer(createSplitCanvas(1500, 1050, ['rgb(0, 255, 0)']), {
      opacity: 50,
      scale: 50,
      x: 25,
    });
    const master = renderMaster([base, top], plan);
    const [first = 0, second = 0, third] = readPixel(master, 100);

    expect(Math.abs(first - 128)).toBeLessThanOrEqual(1);
    expect(Math.abs(second - 128)).toBeLessThanOrEqual(1);
    expect(third).toBe(0);
    expect(readPixel(master, 1400)).toEqual(blue);
  });

  it('prints a layer only in its chosen pockets', () => {
    const top = createLayer(createSplitCanvas(1500, 1050, ['rgb(0, 255, 0)']));
    const masked = { ...top, pockets: [{ row: 0, column: 1 }] };
    const master = renderMaster([base, masked, { ...base, scale: 10, x: 90 }], plan);

    expect(readPixel(master, 100)).toEqual(red);
    expect(readPixel(master, 749)).toEqual(red);
    expect(readPixel(master, 1000)).toEqual([0, 255, 0, 255]);
    expect(readPixel(master, 1300)).toEqual(red);
  });

  it('prints empty and transparent areas on white', () => {
    const transparent = document.createElement('canvas');

    expect(readPixel(renderMaster([], plan), 10)).toEqual(white);
    expect(readPixel(renderMaster([createLayer(transparent)], plan), 10)).toEqual(white);
  });
});
