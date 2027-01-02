import { describe, expect, it, vi } from 'vitest';

import { readPixel } from '../testing/readPixel';
import { createReferenceSheet } from './createReferenceSheet';

describe('createReferenceSheet', () => {
  it('adds a header above the page', () => {
    const { canvas, toPixelRect } = createReferenceSheet(
      { width: 254, height: 254 },
      'Title',
      'Note',
    );

    expect([canvas.width, canvas.height]).toEqual([1500, 1606]);
    expect(toPixelRect({ x: 0, y: 0, width: 254, height: 254 })).toEqual({
      x: 0,
      y: 106,
      width: 1500,
      height: 1500,
    });
    expect(readPixel(canvas, 0, 0)).toEqual([255, 255, 255]);
  });

  it('fails without a canvas', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValueOnce(null);

    expect(() =>
      createReferenceSheet({ width: 10, height: 10 }, 'Title', 'Note'),
    ).toThrow('Canvas is unavailable');
  });
});
