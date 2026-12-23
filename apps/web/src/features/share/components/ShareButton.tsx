import { useState } from 'react';

import { Button } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { ShareDialog } from './ShareDialog';

interface ShareButtonProps {
  readonly binderId: string;
}

export const ShareButton = ({ binderId }: ShareButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dialog = isOpen ? (
    <ShareDialog binderId={binderId} onClose={() => setIsOpen(false)} />
  ) : null;

  return (
    <>
      <Button onClick={() => setIsOpen(true)} size="compact" variant="secondary">
        {messages.share.action}
      </Button>
      {dialog}
    </>
  );
};
