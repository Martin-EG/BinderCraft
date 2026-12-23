import type { RectMm, SizeMm } from '@bindercraft/geometry';

import type { EditedLayer, RenderedLayer } from '../types/layer';
import { getMaskedBounds } from './getMaskedBounds';
import { getTextBounds } from './getTextBounds';

export const getPlacedBounds = (
  layer: EditedLayer | RenderedLayer,
  artboard: SizeMm,
): RectMm => {
  switch (layer.kind) {
    case 'fill':
      return { ...artboard, x: 0, y: 0 };
    case 'image':
      return getMaskedBounds(layer.image.source, artboard, layer).box;
    case 'text':
      return getTextBounds(layer, artboard);
  }
};
