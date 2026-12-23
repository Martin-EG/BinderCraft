import { Button, Dialog } from '@bindercraft/shared/ui';
import { DialogActions } from '@features/binder/components/common/DialogForm.styles';
import { Notice } from '@features/binder/components/common/Page.styles';
import { useMessages } from '@i18n/useMessages';

import { useShareLink } from '../hooks/useShareLink';
import { ShareControls } from './ShareControls';
import { ShareContent } from './ShareDialog.styles';
import { ShareLinkField } from './ShareLinkField';
import { VisibleItemsSummary } from './VisibleItemsSummary';

interface ShareDialogProps {
  readonly binderId: string;
  readonly onClose: () => void;
}

export const ShareDialog = ({ binderId, onClose }: ShareDialogProps) => {
  const messages = useMessages();
  const { createLink, hasActionError, hasLoadError, isPending, setActive, status, url } =
    useShareLink(binderId);

  const loading = hasLoadError ? null : <p role="status">{messages.common.loading}</p>;
  const controls = status ? (
    <ShareControls
      isPending={isPending}
      onChangeActive={setActive}
      onCreate={createLink}
      status={status}
    />
  ) : (
    loading
  );
  const errorMessage = hasLoadError ? messages.share.loadError : messages.share.error;
  const error =
    hasLoadError || hasActionError ? <Notice role="alert">{errorMessage}</Notice> : null;
  const linkField = url && status === 'on' ? <ShareLinkField url={url} /> : null;

  return (
    <Dialog onClose={onClose} title={messages.share.title}>
      <ShareContent>
        <p>{messages.share.description}</p>
        <VisibleItemsSummary />
        {error}
        {linkField}
        {controls}
        <DialogActions>
          <Button onClick={onClose} variant="secondary">
            {messages.common.close}
          </Button>
        </DialogActions>
      </ShareContent>
    </Dialog>
  );
};
