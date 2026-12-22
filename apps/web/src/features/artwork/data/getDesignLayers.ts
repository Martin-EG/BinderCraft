import type { PageFace } from '@bindercraft/domain';
import type { PocketGridGeometry } from '@bindercraft/geometry';

import type { FaceDesign } from '../types/design';
import type { DesignLayer } from '../types/layer';
import { createArtworkPlan } from './createArtworkPlan';
import { toSingleLayer } from './toSingleLayer';

export const getDesignLayers = (
  design: FaceDesign,
  face: PageFace,
  geometry: PocketGridGeometry,
): readonly DesignLayer[] => {
  if (design.layers) return design.layers;
  const { gapMode, region } = design;
  const plan = createArtworkPlan({ face, gapMode, geometry, region });
  return plan ? [toSingleLayer(design, plan.masterMm)] : [];
};
