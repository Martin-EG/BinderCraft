import { expect, it } from 'vitest';

import { shareKeys } from './shareKeys';

it('separates owner status from visitor content', () => {
  expect(shareKeys.status('a')).toEqual(['share-status', 'a']);
  expect(shareKeys.view('a')).toEqual(['shared-binder', 'a']);
});
