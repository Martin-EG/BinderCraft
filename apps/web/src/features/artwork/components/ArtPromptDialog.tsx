import { Button, Dialog } from '@bindercraft/shared/ui';
import type { ImageErrorCode } from '@features/images/types/image';
import { useMessages } from '@i18n/useMessages';

import type { useArtPrompt } from '../hooks/useArtPrompt';
import type { PagePicture } from '../types/artPrompt';
import { ArtPromptFields } from './ArtPromptFields';
import { ArtPromptResult } from './ArtPromptResult';
import { FinishedPictureField } from './FinishedPictureField';
import { PagePictureField } from './PagePictureField';
import { Panel, PanelNote } from './Panel.styles';

interface ArtPromptDialogProps {
  readonly cards: readonly { readonly name: string; readonly pocket: number }[];
  readonly imageError: ImageErrorCode | null;
  readonly isFull: boolean;
  readonly onAddImage: (file: File, picture: PagePicture) => Promise<boolean>;
  readonly onClose: () => void;
  readonly onSelectAll: () => void;
  readonly prompt: ReturnType<typeof useArtPrompt>;
}

export const ArtPromptDialog = ({
  cards,
  imageError,
  isFull,
  onAddImage,
  onClose,
  onSelectAll,
  prompt: { change, insertCount, picture, settings, text },
}: ArtPromptDialogProps) => {
  const messages = useMessages();
  const cardAttachment = picture ? 'page' : 'photo';
  const attachment = settings.cardPocket === null ? null : cardAttachment;
  const pictureField = picture ? <PagePictureField picture={picture} /> : null;
  const finishedField = picture ? (
    <FinishedPictureField
      error={imageError}
      isFull={isFull}
      onAdd={(file) => onAddImage(file, picture)}
      onAdded={onClose}
    />
  ) : null;
  const result = text ? <ArtPromptResult attachment={attachment} text={text} /> : null;

  const refusedNote =
    picture && settings.extent === 'artwork' ? (
      <PanelNote>{messages.artPrompt.refused}</PanelNote>
    ) : null;

  return (
    <Dialog onClose={onClose} title={messages.artPrompt.dialogTitle}>
      <Panel>
        <PanelNote role="status">{messages.artPrompt.pockets(insertCount)}</PanelNote>
        <Button onClick={onSelectAll} size="compact" variant="secondary">
          {messages.artPrompt.selectAll}
        </Button>
        <ArtPromptFields cards={cards} onChange={change} settings={settings} />
        {pictureField}
        {result}
        {refusedNote}
        {finishedField}
        <Button onClick={onClose} variant="secondary">
          {messages.common.close}
        </Button>
      </Panel>
    </Dialog>
  );
};
