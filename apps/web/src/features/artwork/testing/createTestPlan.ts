import { testTemplate } from '@bindercraft/domain/testing';
import type { CropPlan } from '@bindercraft/geometry';
import type { GapMode } from '@bindercraft/print';

import { createArtworkPlan } from '../data/createArtworkPlan';
import { artworkFace } from './artworkFixture';
import { testDesign } from './designFixture';

export const createTestPlan = (gapMode: GapMode = 'compensated'): CropPlan => {
  const plan = createArtworkPlan({
    face: artworkFace,
    gapMode,
    geometry: testTemplate.geometry,
    region: testDesign.region,
  });
  if (!plan) throw new Error('Expected a plan');
  return plan;
};
