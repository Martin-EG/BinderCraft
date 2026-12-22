import type { PageFace } from '@bindercraft/domain';
import type { PocketGridGeometry } from '@bindercraft/geometry';

import type { FaceDesign } from '../types/design';
import type { PrintDesign } from '../types/print';
import { createArtworkPlan } from './createArtworkPlan';
import { downloadOriginals } from './downloadOriginals';
import { getDesignLayers } from './getDesignLayers';
import { listImageLayers } from './listImageLayers';
import { openLayers } from './openLayers';

export const toSavedPrintDesign = (
  design: FaceDesign,
  face: PageFace,
  geometry: PocketGridGeometry,
): PrintDesign | null => {
  const { gapMode, region } = design;
  const plan = createArtworkPlan({ face, gapMode, geometry, region });
  const layers = getDesignLayers(design, face, geometry).filter(
    ({ isVisible }) => isVisible,
  );
  if (!plan || plan.windows.length === 0 || layers.length === 0) return null;

  return {
    gapMode,
    images: listImageLayers(layers),
    openLayers: async () =>
      openLayers({ layers, originals: await downloadOriginals(layers) }),
    plan,
  };
};
