'use client';

import { EmptyState } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { useWorkspaceSession } from '../../hooks/useWorkspaceSession';
import { NavigationLink } from '../common/NavigationLink';
import { Page } from '../common/Page.styles';
import { CardPicker } from '../picker/CardPicker';
import { WorkspaceLayout } from './BinderWorkspace.styles';
import { PlacementConflictDialog } from './PlacementConflictDialog';
import { SelectionBar } from './SelectionBar';
import { SpreadView } from './SpreadView';
import { WorkspaceHeader } from './WorkspaceHeader';

interface BinderWorkspaceProps {
  readonly binderId: string;
}

export const BinderWorkspace = ({ binderId }: BinderWorkspaceProps) => {
  const messages = useMessages();
  const { reload, status } = useWorkspaceSession(binderId);

  if (status === 'loading') {
    return (
      <Page>
        <p role="status">{messages.common.loading}</p>
      </Page>
    );
  }

  if (status !== 'ready') {
    const isMissing = status === 'missing';
    return (
      <Page>
        <EmptyState
          action={<NavigationLink href="/">{messages.workspace.back}</NavigationLink>}
          description={
            isMissing
              ? messages.workspace.missingDescription
              : messages.workspace.errorDescription
          }
          title={
            isMissing ? messages.workspace.missingTitle : messages.workspace.errorTitle
          }
        />
      </Page>
    );
  }

  return (
    <Page>
      <WorkspaceHeader onReload={reload} />
      <WorkspaceLayout>
        <SpreadView />
        <CardPicker />
      </WorkspaceLayout>
      <SelectionBar />
      <PlacementConflictDialog />
    </Page>
  );
};
