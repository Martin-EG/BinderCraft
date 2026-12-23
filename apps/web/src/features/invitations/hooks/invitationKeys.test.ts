import { expect, it } from 'vitest';

import { invitationKeys } from './invitationKeys';

it('keeps access and codes apart', () => {
  expect(invitationKeys.access).not.toEqual(invitationKeys.list);
});
