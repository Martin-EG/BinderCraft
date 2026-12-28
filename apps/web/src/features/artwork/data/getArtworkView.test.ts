import { describe, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import type { PocketPosition } from '@bindercraft/geometry';
import { getFaceSize, getPocketRect } from '@bindercraft/geometry';

import { artworkFace } from '../testing/artworkFixture';
import { createArtworkPlan } from './createArtworkPlan';
import { getArtworkView } from './getArtworkView';
import { WHOLE_PAGE } from './stageZoom';

const { geometry } = testTemplate;
const getView = (region: readonly PocketPosition[]) =>
  getArtworkView(
    geometry,
    createArtworkPlan({
      face: { ...artworkFace, placements: [] },
      gapMode: 'compensated',
      geometry,
      region,
    }),
  );

describe('getArtworkView', () => {
  it('centers one pocket and shows all of it', () => {
    const position = { column: 1, row: 0 };
    const page = getFaceSize(geometry);
    const pocket = getPocketRect(geometry, position);
    const { center, zoom } = getView([position]);

    expect(center.x * page.width).toBeCloseTo(pocket.x + pocket.width / 2);
    expect(center.y * page.height).toBeCloseTo(pocket.y + pocket.height / 2);
    expect(zoom).toBeGreaterThan(100);
    expect((pocket.width * zoom) / 100).toBeLessThan(page.width);
    expect((pocket.height * zoom) / 100).toBeLessThan(page.height);
  });

  it('zooms less for a larger artwork', () => {
    const one = getView([{ column: 0, row: 0 }]);
    const two = getView([
      { column: 0, row: 0 },
      { column: 1, row: 0 },
    ]);

    expect(two.zoom).toBeLessThan(one.zoom);
    expect(two.zoom).toBeGreaterThanOrEqual(100);
  });

  it('shows the whole page without artwork', () => {
    expect(getView([])).toEqual(WHOLE_PAGE);
  });
});
