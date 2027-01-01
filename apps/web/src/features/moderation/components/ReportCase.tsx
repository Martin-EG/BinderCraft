import { use } from 'react';

import { Button } from '@bindercraft/shared/ui';
import { LocaleContext } from '@i18n/localeContext';
import { useMessages } from '@i18n/useMessages';

import { formatModerationDate } from '../data/formatModerationDate';
import type { Decision, ReportedBinder } from '../types/moderation';
import { Actions, Entry, ViewLink } from './Moderation.styles';

interface ReportCaseProps {
  readonly isPending: boolean;
  readonly onDecide: (decision: Decision) => void;
  readonly reported: ReportedBinder;
}

export const ReportCase = ({
  isPending,
  onDecide,
  reported: { binderName, link, ownerEmail, reports },
}: ReportCaseProps) => {
  const { moderation, report } = useMessages();
  const { locale } = use(LocaleContext);
  const owner = ownerEmail ? <p>{moderation.owner(ownerEmail)}</p> : null;

  return (
    <Entry>
      <h3>{binderName}</h3>
      {owner}
      <ul>
        {reports.map(({ createdAt, details, id, reason }) => (
          <li key={id}>
            <strong>{report.reasons[reason]}</strong>
            {' · '}
            {formatModerationDate(locale, createdAt)}
            <div>{details}</div>
          </li>
        ))}
      </ul>
      <Actions>
        <ViewLink
          aria-label={moderation.viewLabel(binderName)}
          href={link}
          rel="noreferrer"
          target="_blank"
        >
          {moderation.view}
        </ViewLink>
        <Button
          aria-label={moderation.blockLabel(binderName)}
          disabled={isPending}
          onClick={() => onDecide('block')}
          size="compact"
          variant="danger"
        >
          {moderation.block}
        </Button>
        <Button
          aria-label={moderation.dismissLabel(binderName)}
          disabled={isPending}
          onClick={() => onDecide('dismiss')}
          size="compact"
          variant="secondary"
        >
          {moderation.dismiss}
        </Button>
      </Actions>
    </Entry>
  );
};
