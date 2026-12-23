import { describe, expect, it } from 'vitest';

import { getLayerBounds } from './getLayerBounds';
import { getResultPlacement } from './getResultPlacement';

describe('getResultPlacement', () => {
  it('covers the art when the card is inside it', () => {
    const picture = {
      art: { height: 70, left: 0, top: 0, width: 100 },
      height: 70,
      width: 100,
    };

    expect(getResultPlacement(picture, { height: 1400, width: 2000 })).toEqual({
      scale: 100,
      x: 50,
      y: 50,
    });
  });

  it.each([
    ['after', { height: 70, left: 0, top: 0, width: 100 }, 160, 70],
    ['before', { height: 70, left: 60, top: 80, width: 100 }, 160, 150],
  ])('keeps a card %s the art outside the print', (_, art, width, height) => {
    const source = { height: height * 9, width: width * 9 };
    const placement = getResultPlacement({ art, height, width }, source);
    const bounds = getLayerBounds(source, art, placement);

    expect(bounds.x).toBeCloseTo(-art.left, 1);
    expect(bounds.y).toBeCloseTo(-art.top, 1);
    expect(bounds.width).toBeCloseTo(width, 1);
    expect(bounds.height).toBeCloseTo(height, 1);
  });

  it('covers the whole picture with a result of another shape', () => {
    const art = { height: 70, left: 0, top: 0, width: 100 };
    const source = { height: 100, width: 100 };
    const placement = getResultPlacement({ art, height: 70, width: 160 }, source);
    const bounds = getLayerBounds(source, art, placement);

    expect(bounds.width).toBeCloseTo(160, 1);
    expect(bounds.y).toBeCloseTo(-45, 1);
  });
});
