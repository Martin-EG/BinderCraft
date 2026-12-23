import { expect, it } from 'vitest';

import { testToken } from '../testing/sharedFixture';
import { shareTokenSchema } from './shareTokenSchema';

it('accepts only complete tokens', () => {
  expect(shareTokenSchema.safeParse(testToken).success).toBe(true);
  expect(shareTokenSchema.safeParse(testToken.slice(1)).success).toBe(false);
  expect(shareTokenSchema.safeParse(`${testToken.slice(1)}?`).success).toBe(false);
});
