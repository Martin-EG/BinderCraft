import { describe, expect, it } from 'vitest';

import { getSlideOffset } from './getSlideOffset';

const input = { direction: 1, pocketHeight: 100, progress: 0, turn: 0 } as const;

describe('getSlideOffset', () => {
  it('starts above the pocket and ends inside it', () => {
    expect(getSlideOffset(input)).toEqual({ x: -0, y: 70, z: 8 });

    const end = getSlideOffset({ ...input, progress: 1 });
    expect(Math.hypot(end.x, end.y, end.z)).toBe(0);
  });

  it('stays in front of the pocket above while they overlap', () => {
    const gap = 5;
    const protectorThickness = 1.9;
    for (let progress = 0; progress <= 1; progress += 0.05) {
      const { y, z } = getSlideOffset({ ...input, progress });
      if (y > gap) expect(z).toBeGreaterThan(protectorThickness);
    }
  });

  it('lifts toward the viewer on both sides of a leaf', () => {
    const back = getSlideOffset({ ...input, direction: -1, turn: 1 });
    expect(back.z).toBeCloseTo(8, 6);

    const upright = getSlideOffset({ ...input, turn: 0.5 });
    expect(upright.x).toBeCloseTo(-8, 6);
    expect(upright.z).toBeCloseTo(0, 6);
  });
});
