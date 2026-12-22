import type { PocketGridGeometry, PocketPosition } from '../types/geometry';
import type { PointMm } from '../types/spatial';
import { isPositionInGrid } from './isPositionInGrid';

export const findPocketAt = (
  geometry: PocketGridGeometry,
  point: PointMm,
): PocketPosition | null => {
  const x = point.x - geometry.margin.left;
  const y = point.y - geometry.margin.top;
  const position = {
    row: Math.floor(y / geometry.pitch.y),
    column: Math.floor(x / geometry.pitch.x),
  };
  const isInAperture =
    x - position.column * geometry.pitch.x <= geometry.aperture.width &&
    y - position.row * geometry.pitch.y <= geometry.aperture.height;

  return isInAperture && isPositionInGrid(geometry, position) ? position : null;
};
