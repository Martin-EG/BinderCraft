import type { PointMm, SizeMm } from '@bindercraft/geometry';

import type { EditedLayer } from '../types/layer';
import { getPlacedBounds } from './getPlacedBounds';
import { isMovable } from './isMovable';
import { rotatePoint } from './rotatePoint';

const isPointInLayer = (
  layer: EditedLayer,
  point: PointMm,
  artboard: SizeMm,
): boolean => {
  const { height, width, x, y } = getPlacedBounds(layer, artboard);
  const center = { x: x + width / 2, y: y + height / 2 };
  const unrotated = rotatePoint(point, center, -layer.rotation);
  return (
    Math.abs(unrotated.x - center.x) <= width / 2 &&
    Math.abs(unrotated.y - center.y) <= height / 2
  );
};

export const findLayerAt = (
  layers: readonly EditedLayer[],
  point: PointMm,
  artboard: SizeMm,
): EditedLayer | null =>
  layers.findLast(
    (layer) => isMovable(layer) && isPointInLayer(layer, point, artboard),
  ) ?? null;
