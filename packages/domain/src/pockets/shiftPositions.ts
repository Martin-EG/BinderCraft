import type { PocketGridGeometry, PocketPosition } from '@bindercraft/geometry';

import type { PositionShift } from '../types/binder';

const getOffset = (
  indexes: readonly number[],
  first: number,
  target: number,
  count: number,
): number =>
  Math.max(
    -Math.min(...indexes),
    Math.min(count - 1 - Math.max(...indexes), target - first),
  );

export const shiftPositions = (
  { columns, rows }: Pick<PocketGridGeometry, 'columns' | 'rows'>,
  positions: readonly PocketPosition[],
  target: PocketPosition,
): readonly PositionShift[] => {
  const ordered = positions.toSorted(
    (first, second) => first.row - second.row || first.column - second.column,
  );
  const [first] = ordered;
  if (!first) return [];

  const rowOffset = getOffset(
    ordered.map(({ row }) => row),
    first.row,
    target.row,
    rows,
  );
  const columnOffset = getOffset(
    ordered.map(({ column }) => column),
    first.column,
    target.column,
    columns,
  );
  return ordered.map((from) => ({
    from,
    to: { row: from.row + rowOffset, column: from.column + columnOffset },
  }));
};
