import { usePathname } from 'next/navigation';

import { Button } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { isPublicPath } from '../data/isPublicPath';
import { useSignOut } from '../hooks/useSignOut';

export const SignOutButton = () => {
  const messages = useMessages();
  const pathname = usePathname();
  const { errorCode, isPending, run } = useSignOut();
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
