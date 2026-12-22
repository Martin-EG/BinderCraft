import { getCoverRect, getEffectivePpi } from '@bindercraft/geometry';

import type { PrintDesign } from '../types/print';

export const getLowestPpi = (designs: readonly PrintDesign[]): number =>
  Math.min(
    ...designs.map(({ framing, plan, size }) =>
      getEffectivePpi(size.width, getCoverRect(size, plan.masterMm, framing).width),
    ),
  );
