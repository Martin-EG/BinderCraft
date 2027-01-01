import { Notice } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { useFocusAfterSave } from '../hooks/useFocusAfterSave';
import { useModerationQueue } from '../hooks/useModerationQueue';
import { BlockedList } from './BlockedList';
import { DecisionLog } from './DecisionLog';
import { Entries, SaveStatus, Section } from './Moderation.styles';
import { ReportCase } from './ReportCase';

export const ModerationQueueView = () => {
  const { common, moderation } = useMessages();
  const { decide, hasActionError, hasLoadError, isPending, queue, savedAt } =
    useModerationQueue();
  const headingRef = useFocusAfterSave<HTMLHeadingElement>(savedAt);
  if (hasLoadError) return <Notice role="alert">{moderation.loadError}</Notice>;
  if (!queue) return <p role="status">{common.loading}</p>;
  const actionError = hasActionError ? (
    <Notice role="alert">{moderation.actionError}</Notice>
  ) : null;
  const empty = queue.cases.length === 0 ? <p>{moderation.noReports}</p> : null;

  return (
    <>
      {actionError}
      <SaveStatus role="status">{savedAt === null ? '' : moderation.saved}</SaveStatus>
      <Section aria-labelledby="open-reports">
        <h2 id="open-reports" ref={headingRef} tabIndex={-1}>
          {moderation.openTitle}
        </h2>
        {empty}
        <Entries>
          {queue.cases.map((reported) => (
            <ReportCase
              isPending={isPending}
              key={reported.binderId}
              onDecide={(decision) => decide({ binderId: reported.binderId, decision })}
              reported={reported}
            />
          ))}
        </Entries>
      </Section>
      <BlockedList
        blocked={queue.blocked}
        isPending={isPending}
        onUnblock={(binderId) => decide({ binderId, decision: 'unblock' })}
      />
      <DecisionLog decisions={queue.decisions} />
    </>
  );
};
