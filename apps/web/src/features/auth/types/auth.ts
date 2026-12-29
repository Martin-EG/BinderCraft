import type { Locale } from '@i18n/types/locale';

export type AuthErrorCode =
  | 'credentials'
  | 'unconfirmed'
  | 'weakPassword'
  | 'samePassword'
  | 'rateLimit'
  | 'invitation'
  | 'registered'
  | 'closed'
  | 'unknown';

export type AuthField = 'email' | 'password' | 'invitationCode';

export interface Credentials {
  readonly email: string;
  readonly invitationCode?: string;
  readonly password: string;
}

export interface NewAccount extends Credentials {
  readonly locale: Locale;
}
