import type { PageFace } from '@bindercraft/domain';
import type { CropPlan, PocketGridGeometry, PocketPosition } from '@bindercraft/geometry';
import { createCropPlan } from '@bindercraft/geometry';
import type { GapMode } from '@bindercraft/print';
import { standardInsertProfile } from '@bindercraft/print';

import { getArtworkPitch } from './getArtworkPitch';

interface ArtworkPlanInput {
  readonly face: PageFace;
  readonly gapMode: GapMode;
  readonly geometry: PocketGridGeometry;
  readonly region: readonly PocketPosition[];
}

export const createArtworkPlan = ({
  face,
  gapMode,
  geometry,
  region,
}: ArtworkPlanInput): CropPlan | null => {
  if (region.length === 0) return null;
  const { ppi, trim } = standardInsertProfile;

  return createCropPlan({
    region,
    reserved: face.placements.map(({ position }) => position),
    trim,
    pitch: getArtworkPitch(gapMode, geometry),
    ppi,
  });
};
