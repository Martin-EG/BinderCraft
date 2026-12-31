import { PageTitle } from '@bindercraft/shared/ui';
import { NavigationLink } from '@features/common/components/NavigationLink';
import { useMessages } from '@i18n/useMessages';

import { EmptyPocketArt } from './EmptyPocketArt';
import { NotFoundDescription, NotFoundPage } from './NotFoundScreen.styles';

export const NotFoundScreen = () => {
  const messages = useMessages();

  return (
    <NotFoundPage>
      <EmptyPocketArt />
      <PageTitle>{messages.shell.notFoundTitle}</PageTitle>
      <NotFoundDescription>{messages.shell.notFoundDescription}</NotFoundDescription>
      <NavigationLink href="/binders">{messages.workspace.back}</NavigationLink>
    </NotFoundPage>
  );
};
