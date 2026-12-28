import { Button } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import type { ShareStatus } from '../types/share';
import { ShareActions, ShareNote } from './ShareDialog.styles';

interface ShareControlsProps {
  readonly isPending: boolean;
  readonly onChangeActive: (isActive: boolean) => void;
  readonly onCreate: () => void;
  readonly status: ShareStatus;
}

export const ShareControls = ({
  isPending,
  onChangeActive,
  onCreate,
  status,
}: ShareControlsProps) => {
  const messages = useMessages();

  if (status === 'blocked') return <p role="status">{messages.share.blocked}</p>;
  if (status === 'none') {
    return (
      <ShareActions>
        <Button isLoading={isPending} onClick={onCreate}>
          {messages.share.create}
        </Button>
      </ShareActions>
    );
  }

  const isOn = status === 'on';
  return (
    <>
      <p role="status">{isOn ? messages.share.on : messages.share.off}</p>
      <ShareActions>
        <Button
          disabled={isPending}
          onClick={() => onChangeActive(!isOn)}
          variant="secondary"
        >
          {isOn ? messages.share.turnOff : messages.share.turnOn}
        </Button>
        <Button disabled={isPending} onClick={onCreate} variant="secondary">
          {messages.share.replace}
        </Button>
      </ShareActions>
      <ShareNote>{messages.share.replaceNote}</ShareNote>
    </>
  );
};
