import { useState } from 'react';

import type { Card } from '@bindercraft/domain';
import { Button, ConfirmDialog } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { useDeleteCard } from '../../hooks/useDeleteCard';
import { Notice } from '../common/Page.styles';

interface DeleteCardProps {
  readonly card: Card;
  readonly onDeleted: () => void;
}

export const DeleteCard = ({ card, onDeleted }: DeleteCardProps) => {
  const { deleteCard, hasError, isDeleting, isInUse } = useDeleteCard();
  const [isConfirming, setIsConfirming] = useState(false);
  const errorMessage = isInUse ? messages.cards.deleteInUse : messages.cards.deleteError;
  const errorNotice = hasError ? <Notice role="alert">{errorMessage}</Notice> : null;

  const confirm = () => {
    setIsConfirming(false);
    deleteCard(card, { onSuccess: onDeleted });
  };
  const confirmation = isConfirming ? (
    <ConfirmDialog
      cancelLabel={messages.common.cancel}
      confirmLabel={messages.common.delete}
      confirmVariant="danger"
      description={messages.cards.deleteDescription(card.name)}
      onCancel={() => setIsConfirming(false)}
      onConfirm={confirm}
      title={messages.cards.deleteTitle}
    />
  ) : null;

  return (
    <>
      {errorNotice}
      <Button
        isLoading={isDeleting}
        onClick={() => setIsConfirming(true)}
        variant="quiet"
      >
        {messages.cards.delete}
      </Button>
      {confirmation}
    </>
  );
};
