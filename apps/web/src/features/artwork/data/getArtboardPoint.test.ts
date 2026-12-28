import { describe, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { getPocketRect } from '@bindercraft/geometry';
import type { GapMode } from '@bindercraft/print';

import { artworkFace } from '../testing/artworkFixture';
import { testDesign } from '../testing/designFixture';
import { createArtworkPlan } from './createArtworkPlan';
import { getArtboardPoint } from './getArtboardPoint';

const { geometry } = testTemplate;
const getCenter = (column: number) => {
  const { height, width, x, y } = getPocketRect(geometry, { column, row: 0 });
  return { x: x + width / 2, y: y + height / 2 };
};
const createPlan = (gapMode: GapMode) => {
  const { region } = testDesign;
  const plan = createArtworkPlan({ face: artworkFace, gapMode, geometry, region });
  if (!plan) throw new Error('Expected a plan');
  return plan;
};

describe('getArtboardPoint', () => {
  it.each(['compensated', 'continuous'] as const)(
    'finds the center of each %s insert',
    (gapMode) => {
      const plan = createPlan(gapMode);

      expect(plan.windows).toHaveLength(2);
      plan.windows.forEach(({ originMm, position, trim }) => {
        const point = getArtboardPoint(getCenter(position.column), geometry, plan);
        expect(point?.position).toEqual(position);
        expect(point?.x).toBeCloseTo(originMm.x + trim.width / 2);
        expect(point?.y).toBeCloseTo(trim.height / 2);
      });
    },
  );

  it('continues across the gap between two inserts', () => {
    const plan = createPlan('compensated');
    const first = getCenter(0);
    const second = getCenter(1);
    const middle = { x: (first.x + second.x) / 2, y: first.y };

    const point = getArtboardPoint(middle, geometry, plan);
    expect(point?.x).toBeCloseTo(plan.masterMm.width / 2);
    expect(point?.y).toBeCloseTo(plan.masterMm.height / 2);
  });

  it('ignores the page margin and pockets without artwork', () => {
    const plan = createPlan('compensated');

    expect(getArtboardPoint({ x: 0, y: 0 }, geometry, plan)).toBeNull();
    const { x, y } = getCenter(0);
    expect(getArtboardPoint({ x, y: y + geometry.pitch.y }, geometry, plan)).toBeNull();
  });
});
