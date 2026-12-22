import type { SizeMm } from '@bindercraft/geometry';

import type { EditedLayer, LayerSettings } from '../types/layer';
import { getPositionRange } from './getPositionRange';

type LayerPosition = Pick<LayerSettings, 'x' | 'y'>;

const clamp = (
  value: number,
  { max, min }: { readonly max: number; readonly min: number },
): number => Math.min(Math.max(value, min), max);

export const clampPosition = (
  layer: EditedLayer,
  artboard: SizeMm,
  { x, y }: LayerPosition,
): LayerPosition => {
  const range = getPositionRange(layer, artboard);
  return { x: clamp(x, range.x), y: clamp(y, range.y) };
};
