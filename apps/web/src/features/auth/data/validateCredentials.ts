import type { AuthField, Credentials } from '../types/auth';

interface CredentialRules {
  readonly fields: readonly AuthField[];
  readonly minPasswordLength: number;
}

export const validateCredentials = (
  { email, password }: Credentials,
  { fields, minPasswordLength }: CredentialRules,
): readonly AuthField[] =>
  fields.filter((field) =>
    field === 'email'
      ? !/^[^\s@]+@[^\s@]+$/.test(email)
      : password.length < minPasswordLength,
  );
