import type { CropPlan, PocketGridGeometry, PointMm } from '@bindercraft/geometry';
import { getFaceSize } from '@bindercraft/geometry';

import type { EditedLayer } from '../types/layer';
import { getLayerCorners } from './getLayerCorners';
import { toPagePoint } from './toPagePoint';

const PAGE_INSET = 4;
const ROTATE_DISTANCE = 12;

const clamp = (value: number, length: number): number =>
  Math.min(Math.max(value, PAGE_INSET), length - PAGE_INSET);

interface HandlePoints {
  readonly corners: readonly [PointMm, PointMm, PointMm, PointMm];
  readonly outline: readonly PointMm[];
  readonly rotate: PointMm;
}

// Handles of a layer that is larger than the page stay at the page edge.
export const getHandlePoints = (
  layer: EditedLayer,
  geometry: PocketGridGeometry,
  plan: CropPlan,
): HandlePoints => {
  const page = getFaceSize(geometry);
  const place = (point: PointMm) => toPagePoint(point, geometry, plan);
  const keepOnPage = ({ x, y }: PointMm) => ({
    x: clamp(x, page.width),
    y: clamp(y, page.height),
  });
  const [topLeft, topRight, bottomRight, bottomLeft] = getLayerCorners(
    layer,
    plan.masterMm,
  );
  const angle = ((layer.rotation - 90) * Math.PI) / 180;
  const top = place({ x: (topLeft.x + topRight.x) / 2, y: (topLeft.y + topRight.y) / 2 });
  const outline = [topLeft, topRight, bottomRight, bottomLeft].map(place);

  return {
    corners: [
      keepOnPage(place(topLeft)),
      keepOnPage(place(topRight)),
      keepOnPage(place(bottomRight)),
      keepOnPage(place(bottomLeft)),
    ],
    outline,
    rotate: keepOnPage({
      x: top.x + Math.cos(angle) * ROTATE_DISTANCE,
      y: top.y + Math.sin(angle) * ROTATE_DISTANCE,
    }),
  };
};
