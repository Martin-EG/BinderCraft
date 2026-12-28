import type { CropPlan } from '@bindercraft/geometry';

import type { PocketMask } from '../types/mask';
import { isShownInPocket } from './isShownInPocket';

export const clipToPockets = (
  context: CanvasRenderingContext2D,
  layer: PocketMask,
  windows: CropPlan['windows'],
): void => {
  if (layer.pockets === null) return;
  context.beginPath();
  windows
    .filter(({ position }) => isShownInPocket(layer, position))
    .forEach(({ pixels: { bottom, left, right, top } }) =>
      context.rect(left, top, right - left, bottom - top),
    );
  context.clip();
};
