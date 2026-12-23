import { expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';

import { getArtworkPitch } from './getArtworkPitch';

it('includes the seams only when they are compensated', () => {
  const { geometry } = testTemplate;

  expect(getArtworkPitch('compensated', geometry)).toEqual(geometry.pitch);
  expect(getArtworkPitch('continuous', geometry)).toEqual({ x: 63.5, y: 88.9 });
});
