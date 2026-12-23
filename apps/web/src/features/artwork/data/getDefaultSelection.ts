import type { PageFace } from '@bindercraft/domain';
import type { PocketGridGeometry, PocketPosition } from '@bindercraft/geometry';

import { listEmptyPockets } from './listEmptyPockets';

export const getDefaultSelection = (
  face: PageFace,
  geometry: PocketGridGeometry,
  taken: readonly PocketPosition[] = [],
): PocketPosition[] => {
  const empty = listEmptyPockets(face, geometry, taken);
  const pairStart = empty.find(({ column, row }) =>
    empty.some((other) => other.row === row && other.column === column + 1),
  );
  if (!pairStart) return empty.slice(0, 1);
  return [pairStart, { row: pairStart.row, column: pairStart.column + 1 }];
};
