import { describe, expect, it } from 'vitest';

import { mmToPoints } from './mmToPoints';

describe('mmToPoints', () => {
  it('keeps the exact physical size of a standard insert', () => {
    expect(mmToPoints(63.5)).toBeCloseTo(180, 10);
    expect(mmToPoints(88.9)).toBeCloseTo(252, 10);
  });

  it('does not round fractional points', () => {
    expect(mmToPoints(210)).toBeCloseTo(595.2756, 4);
  });
});
