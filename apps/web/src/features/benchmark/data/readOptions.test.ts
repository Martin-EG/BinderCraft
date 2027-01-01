import { describe, expect, it } from 'vitest';

import { readOptions } from './readOptions';

describe('readOptions', () => {
  it('measures 20 leaves three times by default', () => {
    expect(readOptions({})).toEqual({ cycles: 3, leafCount: 20 });
  });

  it('accepts a shorter run', () => {
    expect(readOptions({ cycles: '1', leaves: '2' })).toEqual({
      cycles: 1,
      leafCount: 2,
    });
  });

  it('ignores values outside the limits', () => {
    expect(readOptions({ cycles: '99', leaves: '0' })).toEqual({
      cycles: 3,
      leafCount: 20,
    });
    expect(readOptions({ cycles: '1.5', leaves: ['2', '3'] })).toEqual({
      cycles: 3,
      leafCount: 20,
    });
  });
});
