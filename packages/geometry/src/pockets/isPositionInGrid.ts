import type { PocketGridGeometry, PocketPosition } from '../types/geometry';

const isIndexWithin = (index: number, count: number): boolean =>
  Number.isInteger(index) && index >= 0 && index < count;

export const isPositionInGrid = (
  { columns, rows }: Pick<PocketGridGeometry, 'columns' | 'rows'>,
  { column, row }: PocketPosition,
): boolean => isIndexWithin(column, columns) && isIndexWithin(row, rows);
