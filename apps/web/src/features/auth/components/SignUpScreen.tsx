'use client';

import { messages } from '@i18n/messages';

import { authRepository } from '../data/authRepository';
import { useAuthAction } from '../hooks/useAuthAction';
import { AuthForm } from './AuthForm';
import { AuthScreen } from './AuthScreen';

const links = [{ href: '/login', label: messages.auth.haveAccount }];

export const SignUpScreen = () => {
  const { errorCode, isPending, isSuccess, run, submitted } = useAuthAction(
    authRepository.signUp,
  );

  if (isSuccess && submitted) {
    return (
      <AuthScreen
        description={messages.auth.confirmSent(submitted.email)}
        links={[{ href: '/login', label: messages.auth.backToSignIn }]}
        title={messages.auth.checkEmailTitle}
      />
    );
  }

  return (
    <AuthScreen
      description={messages.auth.signUpDescription}
      links={links}
      title={messages.auth.signUpTitle}
    >
      <AuthForm
        errorCode={errorCode}
        fields={['email', 'password']}
        isNewPassword
        isPending={isPending}
        onSubmit={run}
        submitLabel={messages.auth.signUp}
      />
    </AuthScreen>
  );
};
