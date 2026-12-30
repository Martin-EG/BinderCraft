import { describe, expect, it } from 'vitest';

import { getLegalContact } from './getLegalContact';

describe('getLegalContact', () => {
  it('reads the operator and the support email', () => {
    expect(
      getLegalContact({
        OPERATOR_NAME: ' Ana Example, Example City ',
        SUPPORT_EMAIL: ' help@example.com ',
      }),
    ).toEqual({
      operator: 'Ana Example, Example City',
      supportEmail: 'help@example.com',
    });
  });

  it.each([undefined, '', '   ', 'not-an-email'])(
    'publishes no support email for %j',
    (value) => {
      expect(getLegalContact({ SUPPORT_EMAIL: value })).toEqual({
        operator: null,
        supportEmail: null,
      });
    },
  );
});
