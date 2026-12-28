import type { PocketPosition } from '@bindercraft/geometry';

import type { PocketMask } from '../types/mask';

export const isShownInPocket = (
  { pockets }: PocketMask,
  { column, row }: PocketPosition,
): boolean =>
  pockets === null ||
  pockets.some((pocket) => pocket.column === column && pocket.row === row);
