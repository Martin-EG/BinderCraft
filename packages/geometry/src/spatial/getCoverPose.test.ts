import { describe, expect, it } from 'vitest';

import type { BentPoint, SpinePoint } from '../types/spatial';
import { getCoverPose } from './getCoverPose';

const SPINE = 40;
const apply = ({ angle, x, z }: BentPoint, point: SpinePoint): SpinePoint => ({
  x: x + point.x * Math.cos(angle) + point.z * Math.sin(angle),
  z: z - point.x * Math.sin(angle) + point.z * Math.cos(angle),
});

const expectPoint = (actual: SpinePoint, x: number, z: number) => {
  expect(actual.x).toBeCloseTo(x, 8);
  expect(actual.z).toBeCloseTo(z, 8);
};

describe('getCoverPose', () => {
  it('leaves an open cover in place', () => {
    const { board, spine } = getCoverPose(SPINE, 0);

    expectPoint(apply(board, { x: -100, z: 5 }), -100, 5);
    expectPoint(apply(spine, { x: -20, z: 0 }), -20, 0);
  });

  it('folds the front cover over the right side', () => {
    const { board, spine } = getCoverPose(SPINE, 1);

    expectPoint(apply(board, { x: -120, z: 0 }), 120, SPINE);
    expectPoint(apply(board, { x: -120, z: 5 }), 120, SPINE - 5);
    expectPoint(apply(spine, { x: -20, z: 0 }), 20, SPINE);
  });

  it('keeps every hinge connected', () => {
    for (let closure = 0; closure <= 1; closure += 0.1) {
      const { board, spine } = getCoverPose(SPINE, closure);
      const hinge = apply(board, { x: -20, z: 0 });

      expectPoint(apply(spine, { x: 20, z: 0 }), 20, 0);
      expectPoint(apply(spine, { x: -20, z: 0 }), hinge.x, hinge.z);
    }
  });
});
