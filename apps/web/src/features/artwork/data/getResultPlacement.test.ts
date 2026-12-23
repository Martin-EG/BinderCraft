import { describe, expect, it } from 'vitest';

import { getLayerBounds } from './getLayerBounds';
import { getResultPlacement } from './getResultPlacement';

const card = { pocket: 1, left: 60, top: 0, right: 110, bottom: 70 };

describe('getResultPlacement', () => {
  it('covers the art when the card is inside it', () => {
    const picture = {
      art: { height: 70, left: 0, top: 0, width: 100 },
      card,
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
    const placement = getResultPlacement({ art, card, height, width }, source);
    const bounds = getLayerBounds(source, art, placement);

    expect(bounds.x).toBeCloseTo(-art.left, 1);
    expect(bounds.y).toBeCloseTo(-art.top, 1);
    expect(bounds.width).toBeCloseTo(width, 1);
    expect(bounds.height).toBeCloseTo(height, 1);
  });

  it('covers the whole picture with a result of another shape', () => {
    const art = { height: 70, left: 0, top: 0, width: 100 };
    const source = { height: 100, width: 100 };
    const placement = getResultPlacement({ art, card, height: 70, width: 160 }, source);
    const bounds = getLayerBounds(source, art, placement);

    expect(bounds.width).toBeCloseTo(160, 1);
    expect(bounds.y).toBeCloseTo(-45, 1);
  });

  describe('with a drifted card', () => {
    const art = { height: 300, left: 0, top: 0, width: 300 };
    const middle = { pocket: 5, left: 125, top: 115, right: 175, bottom: 185 };
    const picture = { art, card: middle, height: 300, width: 300 };
    const source = { height: 900, width: 900 };

    it('moves the card back and still covers the art', () => {
      const drift = { scale: 1, x: -4, y: -9 };
      const placement = getResultPlacement(picture, source, drift);
      const { height, width, x, y } = getLayerBounds(source, art, placement);
      const scale = width / 300;

      expect(x + (150 + drift.x) * scale).toBeCloseTo(150, 0);
      expect(y + (150 + drift.y) * scale).toBeCloseTo(150, 0);
      expect(x).toBeLessThanOrEqual(0.05);
      expect(y).toBeLessThanOrEqual(0.05);
      expect(x + width).toBeGreaterThanOrEqual(299.95);
      expect(y + height).toBeGreaterThanOrEqual(299.95);
    });

    it('restores the size of the card', () => {
      const { scale } = getResultPlacement(picture, source, { scale: 0.9, x: 0, y: 0 });

      expect(scale).toBeCloseTo(111.11, 1);
    });

    it('keeps the place when filling the uncovered side would be worse', () => {
      const beside = {
        art: { height: 70, left: 0, top: 0, width: 100 },
        card: { pocket: 3, left: 110, top: 0, right: 160, bottom: 70 },
        height: 70,
        width: 160,
      };

      expect(
        getResultPlacement(
          beside,
          { height: 700, width: 1600 },
          { scale: 1, x: 0, y: -5 },
        ),
      ).toEqual(getResultPlacement(beside, { height: 700, width: 1600 }));
    });
  });
});
