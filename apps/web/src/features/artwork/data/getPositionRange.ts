import type { SizeMm } from '@bindercraft/geometry';

import type { LayerSettings } from '../types/layer';
import { getLayerBounds } from './getLayerBounds';

interface Range {
  readonly max: number;
  readonly min: number;
}

// Saved positions may not go beyond this distance.
const MAX_REACH = 9900;

const toRange = (layerSize: number, artboardSize: number): Range => {
  const reach = Math.min(Math.ceil((layerSize / artboardSize) * 50), MAX_REACH);
  return { max: 100 + reach, min: -reach };
};

// At the limits a layer touches the artboard edge from outside.
export const getPositionRange = (
  source: { readonly height: number; readonly width: number },
  artboard: SizeMm,
  scale: LayerSettings['scale'],
): { readonly x: Range; readonly y: Range } => {
  const { height, width } = getLayerBounds(source, artboard, { scale, x: 50, y: 50 });
  return { x: toRange(width, artboard.width), y: toRange(height, artboard.height) };
};
