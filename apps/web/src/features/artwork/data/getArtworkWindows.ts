import type { PageFace } from '@bindercraft/domain';
import type {
  PocketGridGeometry,
  PocketPosition,
  RectMm,
  RelativeRect,
} from '@bindercraft/geometry';
import { getCoverRect, getPocketRect, toRelativeRect } from '@bindercraft/geometry';

import type { FaceDesign } from '../types/design';
import { createArtworkPlan } from './createArtworkPlan';
import { toArtworkFraming } from './toArtworkFraming';

interface ArtworkWindow {
  readonly crop: RelativeRect;
  readonly position: PocketPosition;
  readonly rect: RectMm;
}

export const getArtworkWindows = (
  design: FaceDesign,
  face: PageFace,
  geometry: PocketGridGeometry,
): ArtworkWindow[] => {
  const { framing, gapMode, region } = design;
  const plan = createArtworkPlan({ face, gapMode, geometry, region });
  if (!plan) return [];
  const cover = getCoverRect(design, plan.masterMm, toArtworkFraming(framing));

  return plan.windows.map(({ originMm, position, trim }) => {
    const pocket = getPocketRect(geometry, position);
    return {
      crop: toRelativeRect(
        { ...trim, x: originMm.x - cover.x, y: originMm.y - cover.y },
        cover,
      ),
      position,
      rect: {
        ...trim,
        x: pocket.x + (pocket.width - trim.width) / 2,
        y: pocket.y + (pocket.height - trim.height) / 2,
      },
    };
  });
};
