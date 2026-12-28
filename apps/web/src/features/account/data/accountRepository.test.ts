import { expect, it } from 'vitest';

import { accountRepository } from './accountRepository';

it('offers every account action', () => {
  expect(Object.keys(accountRepository).toSorted()).toEqual([
    'getEmail',
    'getUsage',
    'remove',
  ]);
});
