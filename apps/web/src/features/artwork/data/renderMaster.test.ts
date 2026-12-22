import { describe, expect, it } from 'vitest';

import { createCropPlan } from '@bindercraft/geometry';

import { createSplitCanvas } from '../testing/createSplitCanvas';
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
const readPixel = (canvas: HTMLCanvasElement, x: number) => [
  ...(canvas.getContext('2d')?.getImageData(x, 500, 1, 1).data ?? []),
];

describe('renderMaster', () => {
  it('renders one composition at print resolution', () => {
    const source = createSplitCanvas(1500, 1050, ['rgb(255, 0, 0)', 'rgb(0, 0, 255)']);
    const master = renderMaster(source, plan, { zoom: 1, focusX: 0.5, focusY: 0.5 });

    expect([master.width, master.height]).toEqual([1500, 1050]);
    expect(readPixel(master, 740)).toEqual([255, 0, 0, 255]);
    expect(readPixel(master, 760)).toEqual([0, 0, 255, 255]);
  });

  it('applies zoom and focus', () => {
    const source = createSplitCanvas(1500, 1050, ['rgb(255, 0, 0)', 'rgb(0, 0, 255)']);
    const master = renderMaster(source, plan, { zoom: 2, focusX: 0, focusY: 0 });

    expect(readPixel(master, 1490)).toEqual([255, 0, 0, 255]);
  });

  it('prints transparent areas on white', () => {
    const source = document.createElement('canvas');
    source.width = 1500;
    source.height = 1050;
    const master = renderMaster(source, plan, { zoom: 1, focusX: 0.5, focusY: 0.5 });

    expect(readPixel(master, 10)).toEqual([255, 255, 255, 255]);
  });
});
