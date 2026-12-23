import type { PocketPosition } from '@bindercraft/geometry';

export const hasSamePositions = (
  first: readonly PocketPosition[],
  second: readonly PocketPosition[],
): boolean =>
  first.length === second.length &&
  first.every(({ column, row }) =>
    second.some((position) => position.row === row && position.column === column),
  );
