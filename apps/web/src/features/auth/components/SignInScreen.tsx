'use client';

import { Notice } from '@features/binder/components/common/Page.styles';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { authRepository } from '../data/authRepository';
import { getSafePath } from '../data/getSafePath';
import { navigateTo } from '../data/navigateTo';
import { useAuthAction } from '../hooks/useAuthAction';
import type { Credentials } from '../types/auth';
import { AuthForm } from './AuthForm';
import { AuthScreen } from './AuthScreen';

interface SignInScreenProps {
  readonly hasLinkError?: boolean;
  readonly nextPath?: string | undefined;
}

const getLinks = (messages: Messages) => [
  { href: '/signup', label: messages.auth.needAccount },
  { href: '/forgot-password', label: messages.auth.forgotLink },
];

export const SignInScreen = ({ hasLinkError = false, nextPath }: SignInScreenProps) => {
  const messages = useMessages();
  const { errorCode, isPending, isSuccess, run } = useAuthAction(
    async (credentials: Credentials) => {
      await authRepository.signIn(credentials);
      navigateTo(getSafePath(nextPath));
    },
  );
  const linkNotice = hasLinkError ? (
    <Notice role="alert">{messages.auth.linkError}</Notice>
  ) : null;

  return (
    <AuthScreen
      description={messages.auth.signInDescription}
      links={getLinks(messages)}
      title={messages.auth.signInTitle}
    >
      {linkNotice}
      <AuthForm
        errorCode={errorCode}
        fields={['email', 'password']}
        isPending={isPending || isSuccess}
        onSubmit={run}
        submitLabel={messages.auth.signIn}
      />
    </AuthScreen>
  );
};
