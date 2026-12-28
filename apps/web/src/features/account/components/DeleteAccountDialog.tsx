import { useState } from 'react';

import {
  Button,
  Dialog,
  DialogActions,
  DialogForm,
  Notice,
  TextField,
} from '@bindercraft/shared/ui';
import type { AuthErrorCode } from '@features/auth/types/auth';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { useDeleteAccount } from '../hooks/useDeleteAccount';

interface DeleteAccountDialogProps {
  readonly onCancel: () => void;
}

const getErrorMessage = ({ account, auth }: Messages, errorCode: AuthErrorCode) => {
  if (errorCode === 'credentials') return account.passwordWrong;
  return errorCode === 'rateLimit' ? auth.errors.rateLimit : account.deleteError;
};

export const DeleteAccountDialog = ({ onCancel }: DeleteAccountDialogProps) => {
  const messages = useMessages();
  const { errorCode, isPending, isSuccess, run } = useDeleteAccount();
  const [password, setPassword] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const isMissing = hasSubmitted && password === '';
  const isBusy = isPending || isSuccess;
  const cancel = () => {
    if (!isBusy) onCancel();
  };
  const errorNotice = errorCode ? (
    <Notice role="alert">{getErrorMessage(messages, errorCode)}</Notice>
  ) : null;

  return (
    <Dialog onClose={cancel} title={messages.account.confirmTitle}>
      <DialogForm
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setHasSubmitted(true);
          if (password && !isBusy) run(password);
        }}
      >
        <p>{messages.account.confirmDescription}</p>
        <TextField
          autoComplete="current-password"
          disabled={isBusy}
          error={isMissing ? messages.auth.passwordMissing : undefined}
          label={messages.auth.password}
          onChange={({ target }) => setPassword(target.value)}
          type="password"
          value={password}
        />
        {errorNotice}
        <DialogActions>
          <Button disabled={isBusy} onClick={cancel} variant="secondary">
            {messages.common.cancel}
          </Button>
          <Button isLoading={isBusy} type="submit" variant="danger">
            {messages.account.confirm}
          </Button>
        </DialogActions>
      </DialogForm>
    </Dialog>
  );
};
