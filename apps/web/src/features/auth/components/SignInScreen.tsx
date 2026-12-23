'use client';

import { Notice } from '@features/binder/components/common/Page.styles';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { useSignIn } from '../hooks/useSignIn';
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
  const { errorCode, isPending, isSuccess, run } = useSignIn(nextPath);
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
