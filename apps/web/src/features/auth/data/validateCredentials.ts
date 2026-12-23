import type { AuthField, Credentials } from '../types/auth';
import { normalizeInvitationCode } from './normalizeInvitationCode';

const INVITATION_CODE_LENGTH = 12;

interface CredentialRules {
  readonly fields: readonly AuthField[];
  readonly minPasswordLength: number;
}

export const validateCredentials = (
  { email, invitationCode = '', password }: Credentials,
  { fields, minPasswordLength }: CredentialRules,
): readonly AuthField[] => {
  const isInvalid: Readonly<Record<AuthField, boolean>> = {
    email: !/^[^\s@]+@[^\s@]+$/.test(email),
    invitationCode:
      normalizeInvitationCode(invitationCode).length !== INVITATION_CODE_LENGTH,
    password: password.length < minPasswordLength,
  };
  return fields.filter((field) => isInvalid[field]);
};
