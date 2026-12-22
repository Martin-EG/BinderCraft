import { describe, expect, it } from 'vitest';

import { testDesign } from '../testing/designFixture';
import { findArtworkAt } from './findArtworkAt';

const upper = { design: testDesign, previewUrl: 'upper' };
const lower = {
  design: { ...testDesign, id: 'lower', region: [{ row: 1, column: 0 }] },
  previewUrl: 'lower',
};

describe('findArtworkAt', () => {
  it('finds the artwork that owns a pocket', () => {
    expect(findArtworkAt([upper, lower], { row: 0, column: 1 })).toBe(upper);
    expect(findArtworkAt([upper, lower], { row: 1, column: 0 })).toBe(lower);
    expect(findArtworkAt([upper, lower], { row: 1, column: 1 })).toBeNull();
  });
});
