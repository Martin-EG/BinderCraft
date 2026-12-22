import type { SizeMm } from '@bindercraft/geometry';

import type { EditedLayer } from '../types/layer';
import { getPlacedBounds } from './getPlacedBounds';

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
  layer: EditedLayer,
  artboard: SizeMm,
): { readonly x: Range; readonly y: Range } => {
  const { height, width } = getPlacedBounds(layer, artboard);
  return { x: toRange(width, artboard.width), y: toRange(height, artboard.height) };
};
