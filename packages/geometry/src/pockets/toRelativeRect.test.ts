import { describe, expect, it } from 'vitest';

import { toRelativeRect } from './toRelativeRect';

describe('toRelativeRect', () => {
  it('expresses millimeters as container fractions', () => {
    const rect = { x: 20, y: 10, width: 50, height: 25 };

    expect(toRelativeRect(rect, { width: 200, height: 100 })).toEqual({
      left: 0.1,
      top: 0.1,
      width: 0.25,
      height: 0.25,
    });
  });
});
