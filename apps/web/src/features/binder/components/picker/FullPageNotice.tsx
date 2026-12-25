import { Button } from '@bindercraft/shared/ui';
import { usePageNavigation } from '@features/workspace/hooks/usePageNavigation';
import { useMessages } from '@i18n/useMessages';

import { usePickerTarget } from '../../hooks/usePickerTarget';
import { Message } from './FullPageNotice.styles';

export const FullPageNotice = () => {
  const messages = useMessages();
  const { isFull } = usePickerTarget();
  const { canGoForward, goForward } = usePageNavigation();
  if (!isFull) return null;

  const continueButton = canGoForward ? (
    <Button onClick={goForward} size="compact">
      {messages.workspace.continueNext}
    </Button>
  ) : null;

  return (
    <Message>
      <span role="status">{messages.workspace.pageFull}</span>
      {continueButton}
    </Message>
  );
};
