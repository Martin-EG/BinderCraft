import { useCopyText } from '@bindercraft/shared/clipboard';
import { Button, TextField } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { ShareContent, ShareNote } from './ShareDialog.styles';

interface ShareLinkFieldProps {
  readonly url: string;
}

const copyMessages = {
  idle: '',
  copied: messages.share.copied,
  failed: messages.share.copyFailed,
};

export const ShareLinkField = ({ url }: ShareLinkFieldProps) => {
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
      <ShareNote role="status">{copyMessages[status]}</ShareNote>
      <ShareNote>{messages.share.shownOnce}</ShareNote>
    </ShareContent>
  );
};
