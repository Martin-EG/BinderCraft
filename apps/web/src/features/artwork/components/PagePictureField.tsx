import { Button } from '@bindercraft/shared/ui';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { usePagePicture } from '../hooks/usePagePicture';
import type { PagePicture } from '../types/artPrompt';
import { PanelNote } from './Panel.styles';

interface PagePictureFieldProps {
  readonly picture: PagePicture;
}

const getStatusMessages = ({ artPrompt }: Messages) => ({
  error: artPrompt.pictureFailed,
  idle: '',
  pending: artPrompt.picturePending,
  success: artPrompt.pictureReady,
});

export const PagePictureField = ({ picture }: PagePictureFieldProps) => {
  const messages = useMessages();
  const { isPending, mutate, status } = usePagePicture();

  return (
    <>
      <PanelNote>{messages.artPrompt.pictureNote}</PanelNote>
      <Button disabled={isPending} onClick={() => mutate(picture)} variant="secondary">
        {messages.artPrompt.picture}
      </Button>
      <PanelNote role="status">{getStatusMessages(messages)[status]}</PanelNote>
    </>
  );
};
