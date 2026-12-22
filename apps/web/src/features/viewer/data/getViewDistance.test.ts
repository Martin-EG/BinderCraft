import { describe, expect, it } from 'vitest';

import { getViewDistance } from './getViewDistance';

const view = { fieldOfView: 90, height: 2, width: 4 };

describe('getViewDistance', () => {
  it('fits the limiting dimension', () => {
    expect(getViewDistance({ ...view, aspect: 4 })).toBeCloseTo(1.2, 8);
    expect(getViewDistance({ ...view, aspect: 1 })).toBeCloseTo(2.4, 8);
  });
});
