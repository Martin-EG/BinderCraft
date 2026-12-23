import { expect, it } from 'vitest';

import { createTestImage } from '@features/images/testing/createTestImage';

import { countPixels } from './countPixels';

it('counts a shared image once', () => {
  const image = createTestImage();

  expect(countPixels([])).toBe(0);
  expect(countPixels([image, image, createTestImage()])).toBe(120_000);
});
