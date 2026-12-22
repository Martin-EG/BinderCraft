import { describe, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { getFaceSize } from '@bindercraft/geometry';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createTestPlan } from '../testing/createTestPlan';
import { getHandlePoints } from './getHandlePoints';

const { geometry } = testTemplate;
const plan = createTestPlan();
const page = getFaceSize(geometry);

describe('getHandlePoints', () => {
  it('puts handles on the corners and above the layer', () => {
    const layer = createEditedLayer({ scale: 30 });
    const { corners, outline, rotate } = getHandlePoints(layer, geometry, plan);

    expect(corners).toEqual(outline);
    expect(rotate.x).toBeCloseTo((corners[0].x + corners[1].x) / 2);
    expect(rotate.y).toBeCloseTo(corners[0].y - 12);
  });

  it('turns the rotation handle with the layer', () => {
    const layer = createEditedLayer({ rotation: 90, scale: 30 });
    const { corners, rotate } = getHandlePoints(layer, geometry, plan);

    expect(rotate.x).toBeCloseTo(corners[0].x + 12);
  });

  it('keeps handles of a large layer on the page', () => {
    const layer = createEditedLayer({ scale: 400 });
    const { corners, outline } = getHandlePoints(layer, geometry, plan);

    expect(corners).toEqual([
      { x: 4, y: 4 },
      { x: page.width - 4, y: 4 },
      { x: page.width - 4, y: page.height - 4 },
      { x: 4, y: page.height - 4 },
    ]);
    expect(outline[0]?.x).toBeLessThan(0);
  });
});
