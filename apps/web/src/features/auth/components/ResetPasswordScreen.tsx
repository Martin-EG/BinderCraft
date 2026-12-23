'use client';

import { useMessages } from '@i18n/useMessages';

import { useUpdatePassword } from '../hooks/useUpdatePassword';
import { AuthForm } from './AuthForm';
import { AuthScreen } from './AuthScreen';

export const ResetPasswordScreen = () => {
  const messages = useMessages();
  const { errorCode, isPending, isSuccess, run } = useUpdatePassword();

  return (
    <AuthScreen
      description={messages.auth.resetDescription}
      title={messages.auth.resetTitle}
    >
      <AuthForm
        errorCode={errorCode}
        fields={['password']}
        isNewPassword
        isPending={isPending || isSuccess}
        onSubmit={run}
        submitLabel={messages.auth.savePassword}
      />
    </AuthScreen>
  );
};
