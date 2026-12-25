import { Button, Icon } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { usePickerTarget } from '../../hooks/usePickerTarget';

export const OpenCardsButton = () => {
  const messages = useMessages();
  const { open } = usePickerTarget();

  return (
    <Button onClick={open}>
      <Icon name="plus" />
      {messages.cards.title}
    </Button>
  );
};
