import type { SizeMm } from '@bindercraft/geometry';

import type { EditedLayer, LayerSettings } from '../types/layer';
import { getPositionRange } from './getPositionRange';

const clamp = (
  value: number,
  { max, min }: { readonly max: number; readonly min: number },
): number => Math.min(Math.max(value, min), max);

// A smaller layer has a shorter reach, so its position may need to move inward.
export const resizeLayer = (
  layer: EditedLayer,
  artboard: SizeMm,
  scale: number,
): Pick<LayerSettings, 'scale' | 'x' | 'y'> => {
  const range = getPositionRange({ ...layer, scale }, artboard);
  return { scale, x: clamp(layer.x, range.x), y: clamp(layer.y, range.y) };
};
