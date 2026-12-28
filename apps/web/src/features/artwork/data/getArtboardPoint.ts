import type {
  CropPlan,
  PocketGridGeometry,
  PocketPosition,
  PointMm,
} from '@bindercraft/geometry';
import { getPocketRect } from '@bindercraft/geometry';

interface ArtboardPoint extends PointMm {
  readonly position: PocketPosition;
}

// Each pocket also covers half of the gap around it, so a layer over a gap can be used.
export const getArtboardPoint = (
  { x, y }: PointMm,
  geometry: PocketGridGeometry,
  { windows }: CropPlan,
): ArtboardPoint | null => {
  const { pitch } = geometry;
  for (const { originMm, position, trim } of windows) {
    const pocket = getPocketRect(geometry, position);
    const offset = { x: x - pocket.x, y: y - pocket.y };
    const isInside =
      Math.abs(offset.x - pocket.width / 2) <= pitch.x / 2 &&
      Math.abs(offset.y - pocket.height / 2) <= pitch.y / 2;
    if (isInside) {
      return {
        position,
        x: originMm.x + offset.x - (pocket.width - trim.width) / 2,
        y: originMm.y + offset.y - (pocket.height - trim.height) / 2,
      };
    }
  }
  return null;
};
