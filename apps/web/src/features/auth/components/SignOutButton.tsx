import { usePathname } from 'next/navigation';

import { Button } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { authRepository } from '../data/authRepository';
import { isPublicPath } from '../data/isPublicPath';
import { navigateTo } from '../data/navigateTo';
import { useAuthAction } from '../hooks/useAuthAction';

export const SignOutButton = () => {
  const pathname = usePathname();
  const { errorCode, isPending, run } = useAuthAction(async () => {
    await authRepository.signOut();
    navigateTo('/login');
  });
  if (isPublicPath(pathname)) return null;
  const errorMessage = errorCode ? (
    <span role="alert">{messages.auth.signOutError}</span>
  ) : null;

  return (
    <>
      {errorMessage}
      <Button isLoading={isPending} onClick={() => run()} size="compact" variant="quiet">
        {messages.auth.signOut}
      </Button>
    </>
  );
};
