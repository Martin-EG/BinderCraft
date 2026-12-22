import { getEffectivePpi } from '@bindercraft/geometry';

import type { PrintDesign } from '../types/print';
import { getLayerBounds } from './getLayerBounds';

export const getLowestPpi = (designs: readonly PrintDesign[]): number =>
  Math.min(
    ...designs.flatMap(({ layers, plan }) =>
      layers.map((layer) =>
        getEffectivePpi(layer.width, getLayerBounds(layer, plan.masterMm, layer).width),
      ),
    ),
  );
