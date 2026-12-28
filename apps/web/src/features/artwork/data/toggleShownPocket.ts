import type { PocketPosition } from '@bindercraft/geometry';

import type { PocketMask } from '../types/mask';
import { isShownInPocket } from './isShownInPocket';
import { togglePosition } from './togglePosition';

export const toggleShownPocket = (
  layer: PocketMask,
  position: PocketPosition,
  available: readonly PocketPosition[],
): PocketMask => {
  const shown = available.filter((pocket) => isShownInPocket(layer, pocket));
  const toggled = { pockets: togglePosition(shown, position) };
  // The order of the page keeps equal choices equal when changes are compared.
  const pockets = available.filter((pocket) => isShownInPocket(toggled, pocket));
  return { pockets: pockets.length === available.length ? null : pockets };
};
