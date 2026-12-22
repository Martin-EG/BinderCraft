import type { SizeMm } from '@bindercraft/geometry';

import type { EditedLayer, LayerSettings } from '../types/layer';
import { clampPosition } from './clampPosition';

// A smaller layer has a shorter reach, so its position may need to move inward.
export const resizeLayer = (
  layer: EditedLayer,
  artboard: SizeMm,
  scale: number,
): Pick<LayerSettings, 'scale' | 'x' | 'y'> => ({
  scale,
  ...clampPosition({ ...layer, scale }, artboard, layer),
});
