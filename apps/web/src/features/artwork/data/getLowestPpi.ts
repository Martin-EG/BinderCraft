import { getEffectivePpi } from '@bindercraft/geometry';

import type { PrintDesign } from '../types/print';
import { getLayerBounds } from './getLayerBounds';

export const getLowestPpi = (designs: readonly PrintDesign[]): number =>
  Math.min(
    ...designs.flatMap(({ images, plan }) =>
      images.map((image) =>
        getEffectivePpi(image.width, getLayerBounds(image, plan.masterMm, image).width),
      ),
    ),
  );
