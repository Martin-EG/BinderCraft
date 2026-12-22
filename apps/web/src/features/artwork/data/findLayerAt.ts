import type { PointMm, SizeMm } from '@bindercraft/geometry';

import type { EditedLayer } from '../types/layer';
import { getPlacedBounds } from './getPlacedBounds';
import { isMovable } from './isMovable';

const isPointInLayer = (
  layer: EditedLayer,
  point: PointMm,
  artboard: SizeMm,
): boolean => {
  const { height, width, x, y } = getPlacedBounds(layer, artboard);
  const angle = (-layer.rotation * Math.PI) / 180;
  const offset = { x: point.x - (x + width / 2), y: point.y - (y + height / 2) };
  const unrotated = {
    x: offset.x * Math.cos(angle) - offset.y * Math.sin(angle),
    y: offset.x * Math.sin(angle) + offset.y * Math.cos(angle),
  };
  return Math.abs(unrotated.x) <= width / 2 && Math.abs(unrotated.y) <= height / 2;
};

export const findLayerAt = (
  layers: readonly EditedLayer[],
  point: PointMm,
  artboard: SizeMm,
): EditedLayer | null =>
  layers.findLast(
    (layer) => isMovable(layer) && isPointInLayer(layer, point, artboard),
  ) ?? null;
