'use client';

import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { useRequestReset } from '../hooks/useRequestReset';
import { AuthForm } from './AuthForm';
import { AuthScreen } from './AuthScreen';

const getLinks = (messages: Messages) => [
  { href: '/login', label: messages.auth.backToSignIn },
];

export const ForgotPasswordScreen = () => {
  const messages = useMessages();
  const { errorCode, isPending, isSuccess, run, submitted } = useRequestReset();

  if (isSuccess && submitted) {
    return (
      <AuthScreen
        description={messages.auth.resetSent(submitted.email)}
        links={[{ href: '/login', label: messages.auth.backToSignIn }]}
        title={messages.auth.checkEmailTitle}
      />
    );
  }

  return (
    <AuthScreen
      description={messages.auth.forgotDescription}
      links={getLinks(messages)}
      title={messages.auth.forgotTitle}
    >
      <AuthForm
        errorCode={errorCode}
        fields={['email']}
        isPending={isPending}
        onSubmit={run}
        submitLabel={messages.auth.sendLink}
      />
    </AuthScreen>
  );
};
