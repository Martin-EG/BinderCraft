import type { PocketPosition } from '@bindercraft/geometry';

export const getPanelFileName = (
  leafNumber: number,
  side: 'front' | 'back',
  { column, row }: PocketPosition,
): string =>
  `leaf-${String(leafNumber).padStart(2, '0')}-${side}-row-${row + 1}-column-${column + 1}.png`;
