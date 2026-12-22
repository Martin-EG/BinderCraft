import type { SubmitEvent } from 'react';
import { useState } from 'react';

import { Button, Dialog, TextField } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { useAddCard } from '../../hooks/useAddCard';
import { DialogActions, DialogForm } from '../common/DialogForm.styles';
import { Notice } from '../common/Page.styles';

interface AddCardDialogProps {
  readonly onClose: () => void;
}

const emptyCard = { name: '', setName: '', collectorNumber: '' };

export const AddCardDialog = ({ onClose }: AddCardDialogProps) => {
  const { isError, isPending, mutate } = useAddCard();
  const [values, setValues] = useState(emptyCard);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const isValid = values.name.trim().length > 0;
  const nameError = hasSubmitted && !isValid ? messages.cards.nameError : undefined;
  const saveError = isError ? (
    <Notice role="alert">{messages.cards.saveError}</Notice>
  ) : null;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);
    if (isValid) mutate(values, { onSuccess: onClose });
  };

  return (
    <Dialog onClose={onClose} title={messages.cards.addTitle}>
      <DialogForm noValidate onSubmit={handleSubmit}>
        <TextField
          error={nameError}
          label={messages.cards.name}
          maxLength={80}
          onChange={(event) => setValues({ ...values, name: event.target.value })}
          value={values.name}
        />
        <TextField
          label={messages.cards.setName}
          maxLength={80}
          onChange={(event) => setValues({ ...values, setName: event.target.value })}
          value={values.setName}
        />
        <TextField
          label={messages.cards.number}
          maxLength={20}
          onChange={(event) =>
            setValues({ ...values, collectorNumber: event.target.value })
          }
          value={values.collectorNumber}
        />
        {saveError}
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
