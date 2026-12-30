import { describe, expect, it } from 'vitest';

import { readTarget } from './readTarget';

const ID = '0b2d4a5e-7c1f-4e7a-9d53-0f6f2f1c8a11';
const read = (query: string) => readTarget(`https://files/store-image?${query}`);

describe('readTarget', () => {
  it.each(['original', 'preview'])('reads the place of an %s', (role) => {
    expect(read(`asset=${ID}&role=${role}`)).toEqual({ assetId: ID, role });
  });

  it.each([
    '',
    `asset=${ID}`,
    `asset=${ID}&role=other`,
    'role=original',
    `asset=../${ID}&role=original`,
    `asset=${ID}/x&role=original`,
  ])('rejects "%s"', (query) => {
    expect(read(query)).toBeNull();
  });
});
