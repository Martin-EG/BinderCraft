'use client';

import { Notice } from '@features/binder/components/common/Page.styles';
import { messages } from '@i18n/messages';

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

const links = [
  { href: '/signup', label: messages.auth.needAccount },
  { href: '/forgot-password', label: messages.auth.forgotLink },
];

export const SignInScreen = ({ hasLinkError = false, nextPath }: SignInScreenProps) => {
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
      links={links}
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
