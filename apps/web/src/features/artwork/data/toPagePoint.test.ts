import { describe, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';

import { createTestPlan } from '../testing/createTestPlan';
import { getArtboardPoint } from './getArtboardPoint';
import { toPagePoint } from './toPagePoint';

const { geometry } = testTemplate;

describe('toPagePoint', () => {
  it.each(['compensated', 'continuous'] as const)(
    'reverses pointer positions for %s artwork',
    (gapMode) => {
      const plan = createTestPlan(gapMode);

      [
        { x: 10, y: 20 },
        { x: plan.masterMm.width - 10, y: 60 },
      ].forEach((point) => {
        const result = getArtboardPoint(
          toPagePoint(point, geometry, plan),
          geometry,
          plan,
        );
        expect(result?.x).toBeCloseTo(point.x);
        expect(result?.y).toBeCloseTo(point.y);
      });
    },
  );

  it('keeps distances outside the artboard', () => {
    const plan = createTestPlan();
    const inside = toPagePoint({ x: 0, y: 0 }, geometry, plan);

    expect(toPagePoint({ x: -30, y: -5 }, geometry, plan)).toEqual({
      x: inside.x - 30,
      y: inside.y - 5,
    });
    const empty = { ...plan, windows: [] };
    expect(toPagePoint({ x: 1, y: 2 }, geometry, empty)).toEqual({ x: 1, y: 2 });
  });
});
