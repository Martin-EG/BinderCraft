import type { ReactNode, SubmitEvent } from 'react';
import { useState } from 'react';

import { Button, Notice, TextField } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { validateCredentials } from '../data/validateCredentials';
import type { AuthErrorCode, AuthField, Credentials } from '../types/auth';
import { AuthFormLayout } from './AuthForm.styles';

interface AuthFormProps {
  readonly children?: ReactNode;
  readonly errorCode: AuthErrorCode | null;
  readonly fields: readonly AuthField[];
  readonly isNewPassword?: boolean;
  readonly isPending: boolean;
  readonly onSubmit: (credentials: Credentials) => void;
  readonly submitLabel: string;
}

const NEW_PASSWORD_LENGTH = 8;

export const AuthForm = ({
  children,
  errorCode,
  fields,
  isNewPassword = false,
  isPending,
  onSubmit,
  submitLabel,
}: AuthFormProps) => {
  const messages = useMessages();
  const [credentials, setCredentials] = useState<Credentials>({
    email: '',
    password: '',
  });
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const minPasswordLength = isNewPassword ? NEW_PASSWORD_LENGTH : 1;
  const invalidFields = validateCredentials(credentials, { fields, minPasswordLength });

  const fieldSettings = {
    invitationCode: {
      autoComplete: 'off',
      invalidMessage: messages.auth.invitationCodeInvalid,
      label: messages.auth.invitationCode,
      type: 'text',
    },
    email: {
      autoComplete: 'email',
      invalidMessage: messages.auth.emailInvalid,
      label: messages.auth.email,
      type: 'email',
    },
    password: {
      autoComplete: isNewPassword ? 'new-password' : 'current-password',
      invalidMessage: isNewPassword
        ? messages.auth.passwordInvalid
        : messages.auth.passwordMissing,
      label: isNewPassword ? messages.auth.newPassword : messages.auth.password,
      type: 'password',
    },
  };

  const renderField = (field: AuthField) => {
    const { invalidMessage, ...inputProps } = fieldSettings[field];
    const isInvalid = hasSubmitted && invalidFields.includes(field);
    return (
      <TextField
        {...inputProps}
        error={isInvalid ? invalidMessage : undefined}
        key={field}
        name={field}
        onChange={({ target }) =>
          setCredentials((current) => ({ ...current, [field]: target.value }))
        }
        value={credentials[field] ?? ''}
      />
    );
  };

  const errorNotice = errorCode ? (
    <Notice role="alert">{messages.auth.errors[errorCode]}</Notice>
  ) : null;
  const passwordHint = isNewPassword ? <p>{messages.auth.passwordHint}</p> : null;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);
    if (invalidFields.length === 0) onSubmit(credentials);
  };

  return (
    <AuthFormLayout noValidate onSubmit={handleSubmit}>
      {fields.map(renderField)}
      {passwordHint}
      {errorNotice}
      {children}
      <Button isLoading={isPending} type="submit">
        {submitLabel}
      </Button>
    </AuthFormLayout>
  );
};
