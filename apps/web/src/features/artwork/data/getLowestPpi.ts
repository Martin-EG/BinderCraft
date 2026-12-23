import { getEffectivePpi } from '@bindercraft/geometry';

import type { PrintDesign } from '../types/print';
import { getMaskedBounds } from './getMaskedBounds';

export const getLowestPpi = (designs: readonly PrintDesign[]): number =>
  Math.min(
    ...designs.flatMap(({ images, plan }) =>
      images.map((image) =>
        getEffectivePpi(
          image.width,
          getMaskedBounds(image, plan.masterMm, image).image.width,
        ),
      ),
    ),
  );
