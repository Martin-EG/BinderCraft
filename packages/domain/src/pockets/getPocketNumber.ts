import type { PocketGridGeometry, PocketPosition } from '@bindercraft/geometry';
import { isPositionInGrid } from '@bindercraft/geometry';

import { DomainError } from '../errors/DomainError';

export const getPocketNumber = (
  geometry: PocketGridGeometry,
  position: PocketPosition,
): number => {
  if (!isPositionInGrid(geometry, position)) throw new DomainError('INVALID_POCKET');
  return position.row * geometry.columns + position.column + 1;
};
