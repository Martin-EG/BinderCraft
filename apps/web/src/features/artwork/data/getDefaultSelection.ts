import type { PageFace } from '@bindercraft/domain';
import { listPocketPositions } from '@bindercraft/domain';
import type { PocketGridGeometry, PocketPosition } from '@bindercraft/geometry';

export const getDefaultSelection = (
  face: PageFace,
  geometry: PocketGridGeometry,
  taken: readonly PocketPosition[] = [],
): PocketPosition[] => {
  const isEmpty = ({ column, row }: PocketPosition): boolean =>
    ![...taken, ...face.placements.map(({ position }) => position)].some(
      (position) => position.row === row && position.column === column,
    );
  const empty = listPocketPositions(geometry).filter(isEmpty);
  const pairStart = empty.find(({ column, row }) =>
    empty.some((other) => other.row === row && other.column === column + 1),
  );
  if (!pairStart) return empty.slice(0, 1);
  return [pairStart, { row: pairStart.row, column: pairStart.column + 1 }];
};
