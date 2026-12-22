import { describe, expect, it } from 'vitest';

import { createEditedLayer } from '../testing/createEditedLayer';
import { snapLayer } from './snapLayer';

const artboard = { height: 200, width: 300 };
const lines = { x: [150, 0, 300], y: [100, 0, 200] };
const small = createEditedLayer({ scale: 20 });

describe('snapLayer', () => {
  it('snaps the center to the middle of the artboard', () => {
    expect(snapLayer({ ...small, x: 51, y: 49 }, artboard, lines, 5)).toEqual({
      guides: { x: 150, y: 100 },
      position: { x: 50, y: 50 },
    });
  });

  it('snaps each direction on its own', () => {
    expect(snapLayer({ ...small, x: 11, y: 30 }, artboard, lines, 5)).toEqual({
      guides: { x: 0, y: null },
      position: { x: 10, y: 30 },
    });
  });

  it('uses the visible edges of a rotated layer', () => {
    const layer = { ...small, rotation: 90, x: 7, y: 30 };
    const { guides, position } = snapLayer(layer, artboard, lines, 5);

    expect(guides).toEqual({ x: 0, y: null });
    expect(position.x).toBeCloseTo(6.667);
  });

  it('prefers the closest line', () => {
    const near = { x: [148, 151], y: [] };

    expect(snapLayer(small, artboard, near, 5).guides).toEqual({ x: 151, y: null });
  });
});
