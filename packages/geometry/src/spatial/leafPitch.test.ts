import { describe, expect, it } from 'vitest';

import { LEAF_PITCH_MM } from './leafPitch';

describe('LEAF_PITCH_MM', () => {
  it('leaves room for a card on each side of a sheet', () => {
    expect(LEAF_PITCH_MM).toBeGreaterThan(2);
  });
});
