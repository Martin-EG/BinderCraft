import { expect, it } from 'vitest';

import { formatInvitationCode } from './formatInvitationCode';

it('groups a code so that it is easy to read', () => {
  expect(formatInvitationCode('A1B2C3D4E5F6')).toBe('A1B2-C3D4-E5F6');
  expect(formatInvitationCode('')).toBe('');
});
