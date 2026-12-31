'use client';

import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { useSignUp } from '../hooks/useSignUp';
import { AuthForm } from './AuthForm';
import { AuthScreen } from './AuthScreen';

const getLinks = (messages: Messages) => [
  { href: '/login', label: messages.auth.haveAccount },
];

export const SignUpScreen = () => {
  const messages = useMessages();
  const { errorCode, isPending, isSuccess, result, run, submitted } = useSignUp();

  if (submitted && result?.isSignedIn === false) {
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
      links={getLinks(messages)}
      title={messages.auth.signUpTitle}
    >
      <AuthForm
        errorCode={errorCode}
        fields={['invitationCode', 'email', 'password']}
        isNewPassword
        isPending={isPending || isSuccess}
        onSubmit={run}
        submitLabel={messages.auth.signUp}
      >
        <p>{messages.legal.acceptance}</p>
      </AuthForm>
    </AuthScreen>
  );
};
