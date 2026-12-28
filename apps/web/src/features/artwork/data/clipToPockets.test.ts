import { describe, expect, it } from 'vitest';

import { createSplitCanvas } from '@features/images/testing/createSplitCanvas';

import type { PocketMask } from '../types/mask';
import { clipToPockets } from './clipToPockets';

const windows = [0, 1].map((column) => ({
  originMm: { x: column * 10, y: 0 },
  pixels: { bottom: 10, left: column * 10, right: column * 10 + 10, top: 0 },
  position: { column, row: 0 },
  trim: { height: 10, width: 10 },
}));

const paint = (pockets: PocketMask['pockets']) => {
  const context = createSplitCanvas(20, 10, ['white']).getContext('2d');
  if (!context) throw new Error('Expected a canvas');
  clipToPockets(context, { pockets }, windows);
  context.fillStyle = 'black';
  context.fillRect(0, 0, 20, 10);
  return [9, 10].map((x) => context.getImageData(x, 5, 1, 1).data[0] === 0);
};

describe('clipToPockets', () => {
  it('paints only inside the chosen pockets', () => {
    expect(paint([{ column: 1, row: 0 }])).toEqual([false, true]);
    expect(paint([{ column: 0, row: 0 }])).toEqual([true, false]);
  });

  it('paints everywhere without a choice', () => {
    expect(paint(null)).toEqual([true, true]);
  });

  it('paints nothing when the chosen pockets are not used', () => {
    expect(paint([{ column: 5, row: 5 }])).toEqual([false, false]);
  });
});
