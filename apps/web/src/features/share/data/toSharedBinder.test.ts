import { expect, it } from 'vitest';

import { createSharedContent } from '../testing/createSharedContent';
import { testShared } from '../testing/sharedFixture';
import { toSharedBinder } from './toSharedBinder';

it('validates and converts a shared binder', () => {
  expect(toSharedBinder(createSharedContent())).toEqual(testShared);
  expect(() => toSharedBinder({})).toThrow();
});
