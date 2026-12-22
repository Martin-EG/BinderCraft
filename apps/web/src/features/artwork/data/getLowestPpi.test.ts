import { describe, expect, it } from 'vitest';

import { createPrintDesign } from '../testing/createPrintDesign';
import { getLowestPpi } from './getLowestPpi';

describe('getLowestPpi', () => {
  it('reports the softest artwork', () => {
    const sharp = createPrintDesign({ size: { width: 750, height: 1050 } });
    const soft = createPrintDesign({ size: { width: 375, height: 525 } });

    expect(getLowestPpi([sharp])).toBe(300);
    expect(getLowestPpi([sharp, soft])).toBe(150);
  });
});
