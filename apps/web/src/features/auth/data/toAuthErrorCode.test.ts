import { AuthApiError } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';

import { toAuthErrorCode } from './toAuthErrorCode';

describe('toAuthErrorCode', () => {
  it.each([
    ['invalid_credentials', 'credentials'],
    ['email_not_confirmed', 'unconfirmed'],
    ['weak_password', 'weakPassword'],
    ['same_password', 'samePassword'],
    ['over_email_send_rate_limit', 'rateLimit'],
    ['invitation_invalid', 'invitation'],
    ['signup_disabled', 'closed'],
    ['user_already_exists', 'registered'],
    ['something_new', 'unknown'],
  ])('maps %s to %s', (code, expected) => {
    expect(toAuthErrorCode(new AuthApiError('Failed', 400, code))).toBe(expected);
  });

  it('handles failures without a code', () => {
    expect(toAuthErrorCode(new TypeError('Network'))).toBe('unknown');
    expect(toAuthErrorCode(undefined)).toBe('unknown');
  });
});
