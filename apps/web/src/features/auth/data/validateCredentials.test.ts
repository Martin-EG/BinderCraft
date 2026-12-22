import { describe, expect, it } from 'vitest';

import { validateCredentials } from './validateCredentials';

const rules = { fields: ['email', 'password'], minPasswordLength: 8 } as const;

describe('validateCredentials', () => {
  it('returns each invalid field', () => {
    expect(validateCredentials({ email: 'name', password: 'short' }, rules)).toEqual([
      'email',
      'password',
    ]);
    expect(validateCredentials({ email: 'a@b.co', password: '12345678' }, rules)).toEqual(
      [],
    );
  });

  it('checks only the visible fields', () => {
    expect(
      validateCredentials(
        { email: '', password: '12345678' },
        { ...rules, fields: ['password'] },
      ),
    ).toEqual([]);
  });
});
