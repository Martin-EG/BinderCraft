import { useState } from 'react';

import { Button, Dialog, TextField } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { isBinderNameValid } from '../../data/isBinderNameValid';
import { DialogActions, DialogForm } from '../common/DialogForm.styles';

interface RenameBinderDialogProps {
  readonly currentName: string;
  readonly onCancel: () => void;
  readonly onRename: (name: string) => void;
}

export const RenameBinderDialog = ({
  currentName,
  onCancel,
  onRename,
}: RenameBinderDialogProps) => {
  const messages = useMessages();
  const [name, setName] = useState(currentName);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const isValid = isBinderNameValid(name);
  const error = hasSubmitted && !isValid ? messages.create.nameError : undefined;

  return (
    <Dialog onClose={onCancel} title={messages.library.renameTitle}>
      <DialogForm
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setHasSubmitted(true);
          if (isValid) onRename(name);
        }}
      >
        <TextField
          error={error}
          label={messages.create.name}
          onChange={(event) => setName(event.target.value)}
          value={name}
        />
        <DialogActions>
          <Button onClick={onCancel} variant="secondary">
            {messages.common.cancel}
          </Button>
          <Button type="submit">{messages.common.save}</Button>
        </DialogActions>
      </DialogForm>
    </Dialog>
  );
};
