import { useCopyText } from '@bindercraft/shared/clipboard';
import { Button, TextField } from '@bindercraft/shared/ui';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { ShareContent, ShareNote } from './ShareDialog.styles';

interface ShareLinkFieldProps {
  readonly url: string;
}

const getCopyMessages = (messages: Messages) => ({
  idle: '',
  copied: messages.share.copied,
  failed: messages.share.copyFailed,
});

export const ShareLinkField = ({ url }: ShareLinkFieldProps) => {
  const messages = useMessages();
  const { copy, status } = useCopyText(url);

  return (
    <ShareContent>
      <TextField
        label={messages.share.link}
        onFocus={(event) => event.target.select()}
        readOnly
        value={url}
      />
      <Button onClick={() => void copy()}>{messages.share.copy}</Button>
      <ShareNote role="status">{getCopyMessages(messages)[status]}</ShareNote>
      <ShareNote>{messages.share.shownOnce}</ShareNote>
    </ShareContent>
  );
};
