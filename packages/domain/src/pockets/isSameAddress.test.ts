import { describe, expect, it } from 'vitest';

import { isSameAddress } from './isSameAddress';

const address = { faceId: 'front', position: { row: 1, column: 2 } };

describe('isSameAddress', () => {
  it('matches equal face and position', () => {
    expect(isSameAddress(address, { ...address, position: { row: 1, column: 2 } })).toBe(
      true,
    );
  });

  it.each([
    { faceId: 'back', position: { row: 1, column: 2 } },
    { faceId: 'front', position: { row: 0, column: 2 } },
    { faceId: 'front', position: { row: 1, column: 1 } },
  ])('distinguishes %j', (other) => {
    expect(isSameAddress(address, other)).toBe(false);
  });
});
