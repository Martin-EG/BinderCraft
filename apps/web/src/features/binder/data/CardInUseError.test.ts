import { expect, it } from 'vitest';

import { CardInUseError } from './CardInUseError';

it('can be told apart from other failures', () => {
  expect(new CardInUseError()).toMatchObject({ name: 'CardInUseError' });
});
