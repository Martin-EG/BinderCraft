import { expect, it } from 'vitest';

import { isSampleCard } from './isSampleCard';

it('recognizes built-in cards', () => {
  expect(isSampleCard('sample-1')).toBe(true);
  expect(isSampleCard('mine')).toBe(false);
});
