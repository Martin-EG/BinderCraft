import { describe, expect, it } from 'vitest';

import { createCropPlan } from './createCropPlan';

const trim = { width: 63.5, height: 88.9 };
const continuousPitch = { x: trim.width, y: trim.height };

const createRegion = (columns: number, rows: number) =>
  Array.from({ length: columns * rows }, (_, index) => ({
    row: Math.floor(index / columns),
    column: index % columns,
  }));

const createPlan = (overrides: Partial<Parameters<typeof createCropPlan>[0]> = {}) =>
  createCropPlan({
    region: createRegion(2, 1),
    reserved: [],
    trim,
    pitch: continuousPitch,
    ppi: 300,
    ...overrides,
  });

describe('createCropPlan', () => {
  it.each([
    [2, 1, 1500, 1050, 1],
    [1, 2, 750, 2100, 1],
    [2, 2, 1500, 2100, 3],
    [3, 2, 2250, 2100, 5],
    [3, 3, 2250, 3150, 8],
    [4, 3, 3000, 3150, 11],
  ])('matches the PRD size for %d x %d', (columns, rows, width, height, inserts) => {
    const plan = createPlan({
      region: createRegion(columns, rows),
      reserved: [{ row: 0, column: 0 }],
    });

    expect(plan.masterPixels).toEqual({ width, height });
    expect(plan.windows).toHaveLength(inserts);
    expect(plan.windows).not.toContainEqual(
      expect.objectContaining({ position: { row: 0, column: 0 } }),
    );
  });

  it('shares one pixel edge between continuous panels', () => {
    const [left, right] = createPlan().windows;

    expect(left?.pixels).toEqual({ left: 0, top: 0, right: 750, bottom: 1050 });
    expect(right?.pixels).toEqual({ left: 750, top: 0, right: 1500, bottom: 1050 });
  });

  it('omits artwork hidden by the physical gap', () => {
    const plan = createPlan({ pitch: { x: 68.58, y: 93.98 } });

    expect(plan.masterPixels.width).toBe(1560);
    expect(plan.windows[1]?.originMm).toEqual({ x: 68.58, y: 0 });
    expect(plan.windows[1]?.pixels).toMatchObject({ left: 810, right: 1560 });
  });

  it('measures from the region bounds and skips holes', () => {
    const plan = createPlan({
      region: [
        { row: 1, column: 1 },
        { row: 2, column: 2 },
      ],
    });

    expect(plan.masterPixels).toEqual({ width: 1500, height: 2100 });
    expect(plan.windows.map(({ pixels }) => [pixels.left, pixels.top])).toEqual([
      [0, 0],
      [750, 1050],
    ]);
  });

  it('avoids cumulative rounding drift', () => {
    const plan = createPlan({ region: createRegion(4, 1), ppi: 299 });

    expect(plan.windows.at(-1)?.pixels.right).toBe(plan.masterPixels.width);
  });

  it.each([
    { region: [] },
    { ppi: 0 },
    { ppi: Number.NaN },
    { pitch: { x: 60, y: 88.9 } },
    { pitch: { x: 63.5, y: 80 } },
  ])('rejects invalid input %j', (overrides) => {
    expect(() => createPlan(overrides)).toThrow(RangeError);
  });
});
