import type { AuthErrorCode } from '../types/auth';

const errorCodes: Readonly<Record<string, AuthErrorCode>> = {
  email_not_confirmed: 'unconfirmed',
  invalid_credentials: 'credentials',
  invitation_invalid: 'invitation',
  over_email_send_rate_limit: 'rateLimit',
  over_request_rate_limit: 'rateLimit',
  same_password: 'samePassword',
  signup_disabled: 'closed',
  user_already_exists: 'registered',
  weak_password: 'weakPassword',
};

export const toAuthErrorCode = (error: unknown): AuthErrorCode => {
  const hasCode = error instanceof Error && 'code' in error;
  return (hasCode ? errorCodes[String(error.code)] : undefined) ?? 'unknown';
};
