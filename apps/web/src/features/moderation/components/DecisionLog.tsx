import { use } from 'react';

import { LocaleContext } from '@i18n/localeContext';
import { useMessages } from '@i18n/useMessages';

import { formatModerationDate } from '../data/formatModerationDate';
import type { DecisionRecord } from '../types/moderation';
import { Entries, Entry, Section } from './Moderation.styles';

export const DecisionLog = ({
  decisions,
}: {
  readonly decisions: readonly DecisionRecord[];
}) => {
  const { moderation } = useMessages();
  const { locale } = use(LocaleContext);
  const empty = decisions.length === 0 ? <p>{moderation.noDecisions}</p> : null;
  const getActor = ({ actorEmail, isFromEditor }: DecisionRecord): string =>
    actorEmail ?? (isFromEditor ? moderation.sqlEditor : moderation.deletedAccount);

  return (
    <Section aria-labelledby="decisions">
      <h2 id="decisions">{moderation.logTitle}</h2>
      {empty}
      <Entries>
        {decisions.map((record) => (
          <Entry key={record.id}>
            <strong>
              {moderation.actions[record.action]}
              {': '}
              {record.binderName ?? moderation.deletedBinder(record.binderId)}
            </strong>
            <span>
              {formatModerationDate(locale, record.createdAt)}
              {' · '}
              {getActor(record)}
              {' · '}
              {moderation.closedReports(record.reportCount)}
            </span>
          </Entry>
        ))}
      </Entries>
    </Section>
  );
};
