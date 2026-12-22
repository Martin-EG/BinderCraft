import { testTemplate } from '@bindercraft/domain/testing';
import type { PocketPosition } from '@bindercraft/geometry';

import { createArtworkPlan } from '../data/createArtworkPlan';
import type { PrintDesign } from '../types/print';
import { artworkFace } from './artworkFixture';
import { createSplitCanvas } from './createSplitCanvas';

interface PrintDesignOptions extends Partial<PrintDesign> {
  readonly region?: readonly PocketPosition[];
}

export const createPrintDesign = ({
  region = [{ row: 0, column: 0 }],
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
  return {
    framing: { zoom: 1, focusX: 0.5, focusY: 0.5 },
    gapMode,
    openSource: async () => ({
      release: () => undefined,
      source: createSplitCanvas(150, 210, ['red', 'blue']),
    }),
    plan,
    size: { width: 150, height: 210 },
    ...overrides,
  };
};
