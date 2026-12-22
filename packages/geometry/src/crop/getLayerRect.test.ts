import { describe, expect, it } from 'vitest';

import { getCoverRect } from './getCoverRect';
import { getLayerRect } from './getLayerRect';

const container = { width: 127, height: 88.9 };

describe('getLayerRect', () => {
  it.each([
    { width: 4000, height: 1000 },
    { width: 1000, height: 4000 },
  ])('covers the artboard at full scale: %j', (source) => {
    const rect = getLayerRect(source, container, {
      centerX: 0.5,
      centerY: 0.5,
      scale: 1,
    });
    const cover = getCoverRect(source, container, { focusX: 0.5, focusY: 0.5, zoom: 1 });

    expect(rect.x).toBeCloseTo(cover.x, 8);
    expect(rect.y).toBeCloseTo(cover.y, 8);
    expect(rect.width).toBeCloseTo(cover.width, 8);
    expect(rect.height).toBeCloseTo(cover.height, 8);
  });

  it('keeps its center and proportions while shrinking', () => {
    const source = { width: 127, height: 88.9 };
    const rect = getLayerRect(source, container, { centerX: 0, centerY: 1, scale: 0.5 });

    expect(rect.width).toBeCloseTo(63.5, 8);
    expect(rect.height).toBeCloseTo(44.45, 8);
    expect(rect.x).toBeCloseTo(-31.75, 8);
    expect(rect.y).toBeCloseTo(66.675, 8);
  });

  it.each([
    [{ width: 0, height: 10 }, 1],
    [{ width: 10, height: 10 }, 0],
    [{ width: 10, height: 10 }, Number.NaN],
  ])('rejects a layer without area: %j at %s', (source, scale) => {
    expect(() =>
      getLayerRect(source, container, { centerX: 0.5, centerY: 0.5, scale }),
    ).toThrow(RangeError);
  });
});
