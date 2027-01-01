import { expect, it } from 'vitest';

import { moderationRepository } from './moderationRepository';

it('offers every action of the panel', () => {
  expect(Object.keys(moderationRepository).toSorted()).toEqual([
    'decide',
    'isAdmin',
    'readQueue',
  ]);
});
