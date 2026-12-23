import type { SubmitEvent } from 'react';
import { useState } from 'react';

import type { Card } from '@bindercraft/domain';
import { Button, Dialog } from '@bindercraft/shared/ui';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { createId } from '../../data/createId';
import { useCardPhoto } from '../../hooks/useCardPhoto';
import { useSaveCard } from '../../hooks/useSaveCard';
import type { CardDetails } from '../../types/cardForm';
import { DialogActions, DialogForm } from '../common/DialogForm.styles';
import { Notice } from '../common/Page.styles';
import { CardDetailFields } from './CardDetailFields';
import { CardPhotoFields } from './CardPhotoFields';
import { DeleteCard } from './DeleteCard';

interface CardDialogProps {
  readonly card: Card | null;
  readonly onClose: () => void;
}

const getEmptyDetails = (messages: Messages): CardDetails => ({
  collectorNumber: '',
  game: messages.cards.defaultGame,
  name: '',
  setName: '',
});

const getDetails = ({
  collectorNumber,
  game = '',
  name,
  setName,
}: Card): CardDetails => ({
  collectorNumber,
  game,
  name,
  setName,
});

export const CardDialog = ({ card, onClose }: CardDialogProps) => {
  const messages = useMessages();
  const { isError, isPending, mutate } = useSaveCard();
  const [id] = useState(() => card?.id ?? createId());
  const [details, setDetails] = useState(
    card ? getDetails(card) : getEmptyDetails(messages),
  );
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const photo = useCardPhoto(card?.photo);
  const isValid = details.name.trim().length > 0;
  const nameError = hasSubmitted && !isValid ? messages.cards.nameError : undefined;
  const saveError = isError ? (
    <Notice role="alert">{messages.cards.saveError}</Notice>
  ) : null;
  const deleteAction = card ? <DeleteCard card={card} onDeleted={onClose} /> : null;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);
    if (!isValid) return;
    mutate({ card, details, id, photo: photo.getChange() }, { onSuccess: onClose });
  };

  return (
    <Dialog
      onClose={onClose}
      title={card ? messages.cards.editTitle : messages.cards.addTitle}
    >
      <DialogForm noValidate onSubmit={handleSubmit}>
        <CardDetailFields details={details} nameError={nameError} onChange={setDetails} />
        <CardPhotoFields photo={photo} />
        {saveError}
        {deleteAction}
        <DialogActions>
          <Button onClick={onClose} variant="secondary">
            {messages.common.cancel}
          </Button>
          <Button isLoading={isPending} type="submit">
            {messages.common.save}
          </Button>
        </DialogActions>
      </DialogForm>
    </Dialog>
  );
};
