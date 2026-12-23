import { describe, expect, it } from 'vitest';

import { getTemplate } from '@bindercraft/domain';
import { testTemplate } from '@bindercraft/domain/testing';

import { artworkFace } from '../testing/artworkFixture';
import { createArtworkPlan } from './createArtworkPlan';

const region = [
  { row: 0, column: 0 },
  { row: 0, column: 1 },
  { row: 1, column: 0 },
];
const input = { face: artworkFace, geometry: testTemplate.geometry, region };

describe('createArtworkPlan', () => {
  it('reserves pockets that already hold a card', () => {
    const plan = createArtworkPlan({ ...input, gapMode: 'continuous' });

    expect(plan?.masterMm).toEqual({ width: 127, height: 177.8 });
    expect(plan?.windows.map(({ position }) => position)).toEqual(region.slice(0, 2));
  });

  it('uses the template pitch when compensating for seams', () => {
    const plan = createArtworkPlan({ ...input, gapMode: 'compensated' });

    expect(plan?.windows[1]?.originMm.x).toBe(testTemplate.geometry.pitch.x);
  });

  it('prints card-sized inserts for toploader pockets', () => {
    const { geometry } = getTemplate('toploader-4', 1);
    const plan = createArtworkPlan({ ...input, gapMode: 'compensated', geometry });

    expect(plan?.windows[0]?.trim).toEqual({ width: 63.5, height: 88.9 });
    expect(plan?.windows[1]?.originMm.x).toBe(geometry.pitch.x);
  });

  it('has no plan without a region', () => {
    expect(createArtworkPlan({ ...input, gapMode: 'continuous', region: [] })).toBeNull();
  });
});
