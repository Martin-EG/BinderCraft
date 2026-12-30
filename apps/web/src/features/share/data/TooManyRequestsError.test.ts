import { expect, it } from 'vitest';

import { TooManyRequestsError } from './TooManyRequestsError';

it('can be told apart from other failures', () => {
  expect(new TooManyRequestsError()).toBeInstanceOf(Error);
  expect(new TooManyRequestsError().name).toBe('TooManyRequestsError');
});
