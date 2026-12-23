import { useCopyText } from '@bindercraft/shared/clipboard';
import { Button } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { formatInvitationCode } from '../data/formatInvitationCode';
import type { Invitation } from '../types/invitation';
import { Code, Item, ItemActions } from './InvitationItem.styles';

interface InvitationItemProps {
  readonly invitation: Invitation;
  readonly isPending: boolean;
  readonly onRemove: () => void;
}

export const InvitationItem = ({
  invitation: { code, maxUses, useCount },
  isPending,
  onRemove,
}: InvitationItemProps) => {
  const messages = useMessages();
  const readableCode = formatInvitationCode(code);
  const { copy, status } = useCopyText(readableCode);
  const copyStatus = {
    idle: '',
    copied: messages.invitations.copied,
    failed: messages.invitations.copyFailed,
  }[status];

  return (
    <Item>
      <div>
        <Code>{readableCode}</Code>
        {messages.invitations.uses(useCount, maxUses)}
      </div>
      <ItemActions>
        <span aria-live="polite">{copyStatus}</span>
        <Button
          aria-label={messages.invitations.copyLabel(readableCode)}
          onClick={copy}
          size="compact"
          variant="secondary"
        >
          {messages.invitations.copy}
        </Button>
        <Button
          aria-label={messages.invitations.removeLabel(readableCode)}
          disabled={isPending}
          onClick={onRemove}
          size="compact"
          variant="quiet"
        >
          {messages.invitations.remove}
        </Button>
      </ItemActions>
    </Item>
  );
};
