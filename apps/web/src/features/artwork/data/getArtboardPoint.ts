import type { CropPlan, PocketGridGeometry, PointMm } from '@bindercraft/geometry';
import { getPocketRect } from '@bindercraft/geometry';

// Inserts are centered in their pockets, and gaps can be missing on the artboard.
export const getArtboardPoint = (
  { x, y }: PointMm,
  geometry: PocketGridGeometry,
  { windows }: CropPlan,
): PointMm | null => {
  for (const { originMm, position, trim } of windows) {
    const pocket = getPocketRect(geometry, position);
    const offset = { x: x - pocket.x, y: y - pocket.y };
    const isInside =
      offset.x >= 0 &&
      offset.y >= 0 &&
      offset.x <= pocket.width &&
      offset.y <= pocket.height;
    if (isInside) {
      return {
        x: originMm.x + offset.x - (pocket.width - trim.width) / 2,
        y: originMm.y + offset.y - (pocket.height - trim.height) / 2,
      };
    }
  }
  return null;
};
