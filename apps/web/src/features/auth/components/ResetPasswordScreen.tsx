'use client';

import { useMessages } from '@i18n/useMessages';

import { authRepository } from '../data/authRepository';
import { navigateTo } from '../data/navigateTo';
import { useAuthAction } from '../hooks/useAuthAction';
import type { Credentials } from '../types/auth';
import { AuthForm } from './AuthForm';
import { AuthScreen } from './AuthScreen';

export const ResetPasswordScreen = () => {
  const messages = useMessages();
  const { errorCode, isPending, isSuccess, run } = useAuthAction(
    async (credentials: Credentials) => {
      await authRepository.updatePassword(credentials);
      navigateTo('/');
    },
  );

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
