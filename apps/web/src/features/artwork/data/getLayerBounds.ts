import type { RectMm, SizeMm } from '@bindercraft/geometry';
import { getLayerRect } from '@bindercraft/geometry';

import type { LayerSettings } from '../types/layer';

export const getLayerBounds = (
  source: { readonly height: number; readonly width: number },
  artboard: SizeMm,
  { scale, x, y }: Pick<LayerSettings, 'scale' | 'x' | 'y'>,
): RectMm =>
  getLayerRect(source, artboard, {
    centerX: x / 100,
    centerY: y / 100,
    scale: scale / 100,
  });
