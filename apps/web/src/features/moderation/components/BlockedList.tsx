import { use } from 'react';

import { Button } from '@bindercraft/shared/ui';
import { LocaleContext } from '@i18n/localeContext';
import { useMessages } from '@i18n/useMessages';

import { formatModerationDate } from '../data/formatModerationDate';
import type { BlockedBinder } from '../types/moderation';
import { Entries, Entry, Section } from './Moderation.styles';

interface BlockedListProps {
  readonly blocked: readonly BlockedBinder[];
  readonly isPending: boolean;
  readonly onUnblock: (binderId: string) => void;
}

export const BlockedList = ({ blocked, isPending, onUnblock }: BlockedListProps) => {
  const { moderation } = useMessages();
  const { locale } = use(LocaleContext);
  const empty = blocked.length === 0 ? <p>{moderation.noBlocked}</p> : null;

  return (
    <Section aria-labelledby="blocked-links">
      <h2 id="blocked-links">{moderation.blockedTitle}</h2>
      {empty}
      <Entries>
        {blocked.map(({ binderId, binderName, blockedAt, ownerEmail }) => (
          <Entry key={binderId}>
            <h3>{binderName}</h3>
            <span>{ownerEmail ? moderation.owner(ownerEmail) : null}</span>
            <span>{formatModerationDate(locale, blockedAt)}</span>
            <div>
              <Button
                aria-label={moderation.unblockLabel(binderName)}
                disabled={isPending}
                onClick={() => onUnblock(binderId)}
                size="compact"
                variant="secondary"
              >
                {moderation.unblock}
              </Button>
            </div>
          </Entry>
        ))}
      </Entries>
    </Section>
  );
};
