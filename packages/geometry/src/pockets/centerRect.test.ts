import { describe, expect, it } from 'vitest';

import { centerRect } from './centerRect';

describe('centerRect', () => {
  it('leaves equal space on opposite sides', () => {
    const container = { x: 10, y: 20, width: 100, height: 50 };

    expect(centerRect({ width: 60, height: 30 }, container)).toEqual({
      x: 30,
      y: 30,
      width: 60,
      height: 30,
    });
  });
});
