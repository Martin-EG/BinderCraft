import type { PageFace } from '@bindercraft/domain';
import type { PocketGridGeometry } from '@bindercraft/geometry';

import type { FaceDesign } from '../types/design';
import type { PrintDesign } from '../types/print';
import { artworkStorage } from './artworkStorage';
import { createArtworkPlan } from './createArtworkPlan';
import { loadArtworkImage } from './loadArtworkImage';
import { toArtworkFraming } from './toArtworkFraming';

export const toSavedPrintDesign = (
  { assetId, framing, gapMode, height, region, width }: FaceDesign,
  face: PageFace,
  geometry: PocketGridGeometry,
): PrintDesign | null => {
  const plan = createArtworkPlan({ face, gapMode, geometry, region });
  if (!plan || plan.windows.length === 0) return null;

  return {
    framing: toArtworkFraming(framing),
    gapMode,
    openSource: async () => {
      const original = await artworkStorage.downloadOriginal(assetId);
      const source = await loadArtworkImage(original);
      return { release: () => source.close(), source };
    },
    plan,
    size: { height, width },
  };
};
