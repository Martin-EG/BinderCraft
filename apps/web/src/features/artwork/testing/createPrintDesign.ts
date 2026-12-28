import { testTemplate } from '@bindercraft/domain/testing';
import type { PocketPosition } from '@bindercraft/geometry';
import { createSplitCanvas } from '@features/images/testing/createSplitCanvas';

import { createArtworkPlan } from '../data/createArtworkPlan';
import { NO_MASK } from '../data/maskOptions';
import type { PrintDesign } from '../types/print';
import { artworkFace } from './artworkFixture';

interface PrintDesignOptions extends Partial<PrintDesign> {
  readonly size?: { readonly height: number; readonly width: number };
  readonly region?: readonly PocketPosition[];
}

export const createPrintDesign = ({
  region = [{ row: 0, column: 0 }],
  size = { width: 150, height: 210 },
  ...overrides
}: PrintDesignOptions = {}): PrintDesign => {
  const gapMode = overrides.gapMode ?? 'continuous';
  const plan = createArtworkPlan({
    face: artworkFace,
    gapMode,
    geometry: testTemplate.geometry,
    region,
  });
  if (!plan) throw new Error('Expected a plan');
  const settings = { ...NO_MASK, opacity: 100, rotation: 0, scale: 100, x: 50, y: 50 };
  const source = createSplitCanvas(150, 210, ['red', 'blue']);
  return {
    gapMode,
    images: [{ ...settings, ...size }],
    openLayers: async () => ({
      layers: [{ ...settings, pockets: null, image: { source }, kind: 'image' }],
      release: () => undefined,
    }),
    plan,
    ...overrides,
  };
};
