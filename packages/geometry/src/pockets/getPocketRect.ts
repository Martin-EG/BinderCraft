import type { PocketGridGeometry, PocketPosition, RectMm } from '../types/geometry';
import { isPositionInGrid } from './isPositionInGrid';

export const getPocketRect = (
  geometry: PocketGridGeometry,
  position: PocketPosition,
): RectMm => {
  if (!isPositionInGrid(geometry, position)) {
    throw new RangeError('Pocket position is outside the template grid');
  }

  return {
    x: geometry.margin.left + position.column * geometry.pitch.x,
    y: geometry.margin.top + position.row * geometry.pitch.y,
    width: geometry.aperture.width,
    height: geometry.aperture.height,
  };
};
