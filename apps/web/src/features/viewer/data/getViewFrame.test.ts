import { describe, expect, it } from 'vitest';

import { getViewFrame } from './getViewFrame';

const view = { depth: 0, fieldOfView: 90, height: 2, tilt: 0, width: 4 };

describe('getViewFrame', () => {
  it('fits the limiting dimension around the center', () => {
    expect(getViewFrame({ ...view, aspect: 4 }).distance).toBeCloseTo(1.2, 8);
    expect(getViewFrame({ ...view, aspect: 1 })).toEqual({
      distance: expect.closeTo(2.4, 8),
      lift: 0,
    });
  });

  it('aims higher and moves away for a page that rises', () => {
    const { distance, lift } = getViewFrame({ ...view, aspect: 4, depth: 2, tilt: 0.4 });

    expect(distance).toBeGreaterThan(1.2);
    expect(lift).toBeGreaterThan(0);
  });
});
