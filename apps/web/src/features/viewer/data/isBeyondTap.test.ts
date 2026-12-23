import { describe, expect, it } from 'vitest';

import { isBeyondTap } from './isBeyondTap';

describe('isBeyondTap', () => {
  it.each([
    [0, 0, false],
    [8, 0, false],
    [-9, 0, true],
    [6, 6, true],
  ])('reads a movement of %i and %i pixels', (x, y, expected) => {
    const start = { clientX: 100, clientY: 100 };
    expect(isBeyondTap(start, { clientX: 100 + x, clientY: 100 + y })).toBe(expected);
  });
});
