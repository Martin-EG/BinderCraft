import { describe, expect, it } from 'vitest';

import { createPrintDesign } from '../testing/createPrintDesign';
import { getLowestPpi } from './getLowestPpi';

describe('getLowestPpi', () => {
  it('reports the softest artwork', () => {
    const sharp = createPrintDesign({ size: { width: 750, height: 1050 } });
    const soft = createPrintDesign({ size: { width: 375, height: 525 } });

    const zoomed = {
      ...sharp,
      layers: sharp.layers.flatMap((layer) => [layer, { ...layer, scale: 200 }]),
    };

    expect(getLowestPpi([sharp])).toBe(300);
    expect(getLowestPpi([zoomed])).toBe(150);
    expect(getLowestPpi([sharp, soft])).toBe(150);
  });
});
