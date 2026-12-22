import { describe, expect, it } from 'vitest';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createTextLayer } from '../testing/createTextLayer';
import { getLayerCorners } from './getLayerCorners';
import type { CornerIndex } from './resizeByCorner';
import { resizeByCorner } from './resizeByCorner';

const artboard = { height: 200, width: 300 };
const layer = createEditedLayer({ scale: 50 });

describe('resizeByCorner', () => {
  it('follows the pointer and keeps the opposite corner', () => {
    expect(resizeByCorner(layer, artboard, 2, { x: 75, y: 50 })).toEqual({
      scale: 75,
      x: 62.5,
      y: 62.5,
    });
    expect(resizeByCorner(layer, artboard, 0, { x: 75, y: 50 })).toEqual({
      scale: 25,
      x: 62.5,
      y: 62.5,
    });
  });

  it.each([0, 1, 2, 3] as const)(
    'keeps the corner opposite to %i for rotated text',
    (corner: CornerIndex) => {
      const text = createTextLayer({ rotation: 30 });
      const start = getLayerCorners(text, artboard);
      const opposite = ((corner + 2) % 4) as CornerIndex;
      const distance = {
        x: (start[corner].x - start[opposite].x) / 2,
        y: (start[corner].y - start[opposite].y) / 2,
      };
      const resized = { ...text, ...resizeByCorner(text, artboard, corner, distance) };
      const end = getLayerCorners(resized, artboard)[opposite];

      expect(resized.scale).toBeCloseTo(150);
      expect(end.x).toBeCloseTo(start[opposite].x, 1);
      expect(end.y).toBeCloseTo(start[opposite].y, 1);
    },
  );

  it('stays within the allowed sizes', () => {
    expect(resizeByCorner(layer, artboard, 2, { x: -900, y: -600 }).scale).toBe(10);
    expect(resizeByCorner(layer, artboard, 2, { x: 9000, y: 6000 }).scale).toBe(400);
  });
});
