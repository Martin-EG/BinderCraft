import type { PointMm, SizeMm } from '@bindercraft/geometry';

import type { EditedLayer, LayerSettings } from '../types/layer';
import { clampPosition } from './clampPosition';
import { getLayerCorners } from './getLayerCorners';
import { MAX_SCALE, MIN_SCALE } from './layerLimits';

export type CornerIndex = 0 | 1 | 2 | 3;

const opposites = { 0: 2, 1: 3, 2: 0, 3: 1 } as const;

const round = (value: number): number => Math.round(value * 100) / 100;

// The opposite corner stays in place and the proportions never change.
export const resizeByCorner = (
  layer: EditedLayer,
  artboard: SizeMm,
  corner: CornerIndex,
  distance: PointMm,
): Pick<LayerSettings, 'scale' | 'x' | 'y'> => {
  const corners = getLayerCorners(layer, artboard);
  const anchor = corners[opposites[corner]];
  const start = corners[corner];
  const diagonal = { x: start.x - anchor.x, y: start.y - anchor.y };
  const length = diagonal.x ** 2 + diagonal.y ** 2;
  const growth = (distance.x * diagonal.x + distance.y * diagonal.y) / length;
  const wanted = round(layer.scale * (1 + growth));
  const scale = Math.min(Math.max(wanted, MIN_SCALE), MAX_SCALE);
  const ratio = scale / layer.scale / 2;
  const position = {
    x: round(((anchor.x + diagonal.x * ratio) / artboard.width) * 100),
    y: round(((anchor.y + diagonal.y * ratio) / artboard.height) * 100),
  };

  return { scale, ...clampPosition({ ...layer, scale }, artboard, position) };
};
