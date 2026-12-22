export type AuthErrorCode =
  | 'credentials'
  | 'unconfirmed'
  | 'weakPassword'
  | 'samePassword'
  | 'rateLimit'
  | 'unknown';

export type AuthField = 'email' | 'password';

export interface Credentials {
  readonly email: string;
  readonly password: string;
}
