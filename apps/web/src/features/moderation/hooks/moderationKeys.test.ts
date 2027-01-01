import { expect, it } from 'vitest';

import { moderationKeys } from './moderationKeys';

it('keeps access and reports apart', () => {
  expect(moderationKeys.access).not.toEqual(moderationKeys.queue);
});
