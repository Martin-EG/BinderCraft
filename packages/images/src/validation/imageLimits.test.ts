import { expect, it } from 'vitest';

import { imageLimits } from './imageLimits';

it('never allows more than the storage bucket and the database accept', () => {
  expect(imageLimits.original).toMatchObject({ bytes: 31_457_280, pixels: 60_000_000 });
  expect(imageLimits.preview.bytes).toBeLessThan(imageLimits.original.bytes);
});
