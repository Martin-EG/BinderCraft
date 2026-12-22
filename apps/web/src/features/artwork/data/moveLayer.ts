import type { PointMm, SizeMm } from '@bindercraft/geometry';

import type { EditedLayer, LayerSettings } from '../types/layer';
import { clampPosition } from './clampPosition';

const roundPercent = (value: number): number => Math.round(value * 10) / 10;

export const moveLayer = (
  layer: EditedLayer,
  artboard: SizeMm,
  distance: PointMm,
): Pick<LayerSettings, 'x' | 'y'> =>
  clampPosition(layer, artboard, {
    x: roundPercent(layer.x + (distance.x / artboard.width) * 100),
    y: roundPercent(layer.y + (distance.y / artboard.height) * 100),
  });
