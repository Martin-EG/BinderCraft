import type { PageFace } from '@bindercraft/domain';
import { listPocketPositions } from '@bindercraft/domain';
import type { PocketGridGeometry, PocketPosition } from '@bindercraft/geometry';

export const listEmptyPockets = (
  face: PageFace,
  geometry: PocketGridGeometry,
  taken: readonly PocketPosition[] = [],
): PocketPosition[] => {
  const used = [...taken, ...face.placements.map(({ position }) => position)];
  return listPocketPositions(geometry).filter(
    ({ column, row }) =>
      !used.some((position) => position.row === row && position.column === column),
  );
};
