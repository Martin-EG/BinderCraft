import { expect, it } from 'vitest';

import { normalizeInvitationCode } from './normalizeInvitationCode';

it('ignores case, spaces and dashes', () => {
  expect(normalizeInvitationCode(' a1b2-c3d4 e5f6 ')).toBe('A1B2C3D4E5F6');
});
