import { expect, it } from 'vitest';

import { invitationRepository } from './invitationRepository';

it('offers every invitation action', () => {
  expect(Object.keys(invitationRepository).toSorted()).toEqual([
    'canInvite',
    'create',
    'list',
    'remove',
  ]);
});
