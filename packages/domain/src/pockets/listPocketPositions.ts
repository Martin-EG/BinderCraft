import type { PocketGridGeometry, PocketPosition } from '@bindercraft/geometry';

export const listPocketPositions = ({
  columns,
  rows,
}: Pick<PocketGridGeometry, 'columns' | 'rows'>): PocketPosition[] =>
  Array.from({ length: columns * rows }, (_, index) => ({
    row: Math.floor(index / columns),
    column: index % columns,
  }));
