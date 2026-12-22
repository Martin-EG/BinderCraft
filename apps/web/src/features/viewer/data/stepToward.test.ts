import { describe, expect, it } from 'vitest';

import { stepToward } from './stepToward';

describe('stepToward', () => {
  it('approaches in both directions without overshooting', () => {
    expect(stepToward(0, 1, 0.1)).toBeCloseTo(0.451, 3);
    expect(stepToward(1, 0, 0.1)).toBeCloseTo(0.549, 3);
  });

  it('arrives exactly', () => {
    let value = 0;
    for (let frame = 0; frame < 90; frame += 1) value = stepToward(value, 1, 1 / 60);

    expect(value).toBe(1);
  });
});
