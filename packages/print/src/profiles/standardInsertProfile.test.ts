import { describe, expect, it } from 'vitest';

import { mmToPixels } from '@bindercraft/geometry';

import { standardInsertProfile } from './standardInsertProfile';

describe('standardInsertProfile', () => {
  it('matches the 750 x 1050 px standard insert', () => {
    const { ppi, trim } = standardInsertProfile;

    expect(mmToPixels(trim.width, ppi)).toBe(750);
    expect(mmToPixels(trim.height, ppi)).toBe(1050);
  });

  it('stays unverified until a physical fit test passes', () => {
    expect(standardInsertProfile.verificationStatus).toBe('unverified');
  });
});
