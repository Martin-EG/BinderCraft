import type { CropPlan, PocketGridGeometry, PointMm } from '@bindercraft/geometry';
import { getPocketRect } from '@bindercraft/geometry';

const getDistance = (value: number, start: number, length: number): number =>
  Math.max(start - value, 0, value - start - length);

// Without gaps the artboard is not continuous on the page, so the nearest insert decides.
export const toPagePoint = (
  { x, y }: PointMm,
  geometry: PocketGridGeometry,
  { windows }: CropPlan,
): PointMm => {
  const [nearest] = windows.toSorted((first, second) => {
    const [firstDistance = 0, secondDistance = 0] = [first, second].map(
      ({ originMm, trim }) =>
        Math.hypot(
          getDistance(x, originMm.x, trim.width),
          getDistance(y, originMm.y, trim.height),
        ),
    );
    return firstDistance - secondDistance;
  });
  if (!nearest) return { x, y };
  const { originMm, position, trim } = nearest;
  const pocket = getPocketRect(geometry, position);

  return {
    x: pocket.x + (pocket.width - trim.width) / 2 + x - originMm.x,
    y: pocket.y + (pocket.height - trim.height) / 2 + y - originMm.y,
  };
};
