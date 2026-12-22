import { describe, expect, it } from 'vitest';

import { getCoverRect } from './getCoverRect';

const container = { width: 127, height: 88.9 };
const centered = { zoom: 1, focusX: 0.5, focusY: 0.5 };

describe('getCoverRect', () => {
  it.each([
    { width: 4000, height: 1000 },
    { width: 1000, height: 4000 },
  ])('covers the master without stretching %j', (source) => {
    const rect = getCoverRect(source, container, centered);

    expect(rect.width / rect.height).toBeCloseTo(source.width / source.height, 8);
    expect(rect.width).toBeGreaterThanOrEqual(container.width - 1e-9);
    expect(rect.height).toBeGreaterThanOrEqual(container.height - 1e-9);
    expect(rect.x + rect.width / 2).toBeCloseTo(container.width / 2, 8);
  });

  it('anchors the focus to each edge', () => {
    const source = { width: 1000, height: 1000 };
    const start = getCoverRect(source, container, { zoom: 2, focusX: 0, focusY: 0 });
    const end = getCoverRect(source, container, { zoom: 2, focusX: 1, focusY: 1 });

    expect(start.x).toBeCloseTo(0, 8);
    expect(start.y).toBeCloseTo(0, 8);
    expect(end.x + end.width).toBeCloseTo(container.width, 8);
    expect(end.y + end.height).toBeCloseTo(container.height, 8);
  });

  it.each([
    [{ width: 0, height: 10 }, centered],
    [
      { width: 10, height: 10 },
      { ...centered, zoom: 0.9 },
    ],
    [
      { width: 10, height: 10 },
      { ...centered, focusX: 1.1 },
    ],
    [
      { width: 10, height: 10 },
      { ...centered, focusY: Number.NaN },
    ],
  ])('rejects source %j with framing %j', (source, framing) => {
    expect(() => getCoverRect(source, container, framing)).toThrow(RangeError);
  });
});
