'use client';

import type { ReactNode } from 'react';

import { useIsBelow } from '@bindercraft/shared/design';
import { EmptyState, Page } from '@bindercraft/shared/ui';
import { NavigationLink } from '@features/common/components/NavigationLink';
import { useMessages } from '@i18n/useMessages';

import { useWorkspaceSession } from '../../hooks/useWorkspaceSession';
import { CardPicker } from '../picker/CardPicker';
import { CardSheet } from '../picker/CardSheet';
import { WorkspaceLayout } from './BinderWorkspace.styles';
import { CoverButton } from './CoverButton';
import { PlacementConflictDialog } from './PlacementConflictDialog';
import { SelectionBar } from './SelectionBar';
import { SpreadView } from './SpreadView';
import { WorkspaceHeader } from './WorkspaceHeader';

interface BinderWorkspaceProps {
  readonly binderId: string;
  readonly headerActions?: ReactNode;
}

export const BinderWorkspace = ({ binderId, headerActions }: BinderWorkspaceProps) => {
  const messages = useMessages();
  const hasSheet = useIsBelow('desktop');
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
          action={
            <NavigationLink href="/binders">{messages.workspace.back}</NavigationLink>
          }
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

  const sideCards = hasSheet ? null : <CardPicker />;
  const actions = (
    <>
      <CoverButton />
      {headerActions}
    </>
  );
  const sheetCards = hasSheet ? <CardSheet /> : null;

  return (
    <Page>
      <WorkspaceHeader actions={actions} onReload={reload} />
      <WorkspaceLayout>
        <SpreadView />
        {sideCards}
      </WorkspaceLayout>
      {sheetCards}
      <SelectionBar />
      <PlacementConflictDialog />
    </Page>
  );
};
