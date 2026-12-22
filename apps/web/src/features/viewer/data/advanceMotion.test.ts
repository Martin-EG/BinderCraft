import { describe, expect, it } from 'vitest';

import type { BinderMotion, MotionTarget } from '../types/viewer';
import { advanceMotion } from './advanceMotion';

const target = { isOpen: true, isReduced: false, spreadIndex: 1 };
const createMotion = (overrides: Partial<BinderMotion> = {}): BinderMotion => ({
  closure: 0,
  dragPosition: null,
  position: 0,
  ...overrides,
});
const run = (motion: BinderMotion, motionTarget: MotionTarget): number => {
  let frames = 1;
  while (advanceMotion(motion, motionTarget, 1 / 60) && frames < 1000) frames += 1;
  return frames;
};

describe('advanceMotion', () => {
  it('turns to the logical spread and stops', () => {
    const motion = createMotion();
    const frames = run(motion, target);

    expect(motion.position).toBe(1);
    expect(frames).toBeGreaterThan(20);
    expect(frames).toBeLessThan(90);
  });

  it('animates only the last leaf of a long jump', () => {
    const motion = createMotion();
    advanceMotion(motion, { ...target, spreadIndex: 10 }, 0.01);

    expect(motion.position).toBeGreaterThan(9);
  });

  it('follows a dragged page', () => {
    const motion = createMotion({ dragPosition: 0.4 });

    expect(advanceMotion(motion, target, 0.01)).toBe(false);
    expect(motion.position).toBe(0.4);
  });

  it('settles pages before closing', () => {
    const motion = createMotion();
    advanceMotion(motion, { ...target, isOpen: false }, 0.01);
    expect(motion.closure).toBe(0);

    run(motion, { ...target, isOpen: false });
    expect(motion).toMatchObject({ closure: 1, position: 1 });
  });

  it('opens before turning', () => {
    const motion = createMotion({ closure: 1 });
    advanceMotion(motion, target, 0.01);
    expect(motion.position).toBe(0);

    run(motion, target);
    expect(motion).toMatchObject({ closure: 0, position: 1 });
  });

  it('changes state without animation when motion is reduced', () => {
    const motion = createMotion();

    expect(advanceMotion(motion, { ...target, isReduced: true }, 0.01)).toBe(false);
    expect(motion.position).toBe(1);
  });
});
