import type { PocketPosition } from '@bindercraft/geometry';

export const togglePosition = (
  region: readonly PocketPosition[],
  { column, row }: PocketPosition,
): readonly PocketPosition[] => {
  const remaining = region.filter(
    (position) => position.row !== row || position.column !== column,
  );
  return remaining.length < region.length ? remaining : [...region, { row, column }];
};
