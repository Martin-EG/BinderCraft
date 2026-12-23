import type { PageFace } from '@bindercraft/domain';
import type { PocketGridGeometry, PocketPosition } from '@bindercraft/geometry';
import { toArtworkFraming } from '@features/images/data/toArtworkFraming';

import { createArtworkPlan } from '../data/createArtworkPlan';
import type { FaceArtwork } from '../types/design';
import { InsertPreview } from './InsertPreview';

export const renderPlacedArtwork = (
  { design, previewUrl }: FaceArtwork,
  face: PageFace,
  geometry: PocketGridGeometry,
  { column, row }: PocketPosition,
) => {
  const { framing, gapMode, region } = design;
  const plan = createArtworkPlan({ face, gapMode, geometry, region });
  const cropWindow = plan?.windows.find(
    ({ position }) => position.row === row && position.column === column,
  );
  if (!plan || !cropWindow) return null;

  return (
    <InsertPreview
      aperture={geometry.aperture}
      cropWindow={cropWindow}
      framing={toArtworkFraming(framing)}
      image={{ source: design, url: previewUrl }}
      masterMm={plan.masterMm}
    />
  );
};
