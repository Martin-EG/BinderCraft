import { describe, expect, it } from 'vitest';

import { mmToWorldUnits } from './mmToWorldUnits';

describe('mmToWorldUnits', () => {
  it('maps 100 mm to one world unit', () => {
    expect(mmToWorldUnits(100)).toBe(1);
    expect(mmToWorldUnits(63.5)).toBeCloseTo(0.635, 10);
  });
});
