import { describe, expect, it, vi } from 'vitest';

import { createPocket } from '../testing/createPocket';
import { readPixel } from '../testing/readPixel';
import { createReferenceSheet } from './createReferenceSheet';
import { drawPocketBox } from './drawPocketBox';

const draw = (status: 'reserved' | 'unused') => {
  const sheet = createReferenceSheet({ width: 66, height: 91 }, 'Title', 'Note');
  const fillText = vi.spyOn(sheet.context, 'fillText');
  drawPocketBox(sheet, createPocket({ status }), ['Pocket 1', 'Card']);
  const { x, y } = sheet.toPixelRect({ x: 5, y: 5, width: 0, height: 0 });
  return { fill: readPixel(sheet.canvas, x, y), fillText };
};

describe('drawPocketBox', () => {
  it('shades a pocket that holds a card', () => {
    const { fill, fillText } = draw('reserved');

    expect(fill).toEqual([211, 211, 211]);
    expect(fillText.mock.calls.map(([line]) => line)).toEqual(['Pocket 1', 'Card']);
  });

  it('leaves other pockets white', () => {
    expect(draw('unused').fill).toEqual([255, 255, 255]);
  });
});
