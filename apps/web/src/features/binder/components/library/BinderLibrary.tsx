'use client';

import type { Binder } from '@bindercraft/domain';
import { EmptyState, Notice, Page, PageHeading, PageTitle } from '@bindercraft/shared/ui';
import { NavigationLink } from '@features/common/components/NavigationLink';
import { SaveErrorNotice } from '@features/common/components/SaveErrorNotice';
import { InvitationsLink } from '@features/invitations/components/InvitationsLink';
import { AdminLink } from '@features/moderation/components/AdminLink';
import { useMessages } from '@i18n/useMessages';

import { useLibraryActions } from '../../hooks/useLibraryActions';
import { useLibraryBinders } from '../../hooks/useLibraryBinders';
import { ArchivedBinders } from './ArchivedBinders';
import { ArchiveStatus, BinderGrid, HeadingActions } from './BinderLibrary.styles';
import { BinderTile } from './BinderTile';
import { LocalImportNotice } from './LocalImportNotice';

export const BinderLibrary = () => {
  const messages = useMessages();
  const { active, archived, hasArchiveError, isError, isLoading } = useLibraryBinders();
  const { changeCover, duplicate, error, lastArchived, remove, rename, setArchived } =
    useLibraryActions();
  const createLink = (
    <NavigationLink href="/binders/new">{messages.library.create}</NavigationLink>
  );
  const hasActive = active.length > 0;
  const hasArchived = archived.length > 0;

  const renderTile = (binder: Binder) => {
    const isArchived = archived.includes(binder);
    return (
      <li key={binder.id}>
        <BinderTile
          binder={binder}
          isArchived={isArchived}
          onArchive={() => setArchived({ binder, isArchived: !isArchived })}
          onCoverChange={(cover) => changeCover({ binder, cover })}
          onDelete={() => remove(binder.id)}
          onDuplicate={() =>
            duplicate({ binder, name: messages.library.copyName(binder.name) })
          }
          onRename={(name) => rename({ binder, name })}
        />
      </li>
    );
  };

  const renderContent = () => {
    if (isError) return <Notice role="alert">{messages.library.error}</Notice>;
    if (isLoading) return <p role="status">{messages.common.loading}</p>;
    if (hasActive) return <BinderGrid>{active.map(renderTile)}</BinderGrid>;
    if (hasArchived) return <p>{messages.library.allArchived}</p>;
    return (
      <EmptyState
        action={createLink}
        description={messages.library.emptyDescription}
        title={messages.library.emptyTitle}
      />
    );
  };

  const headingAction = hasActive || hasArchived ? createLink : null;
  const actionError = (
    <SaveErrorNotice error={error} fallback={messages.library.actionError} />
  );
  const archiveError =
    hasArchiveError && !isError ? (
      <Notice role="alert">{messages.library.archiveError}</Notice>
    ) : null;
  const archiveStatus = lastArchived
    ? messages.library.archiveChanged(lastArchived.binder.name, lastArchived.isArchived)
    : '';

  return (
    <Page>
      <PageHeading>
        <PageTitle>{messages.library.title}</PageTitle>
        <HeadingActions>
          <AdminLink />
          <InvitationsLink />
          <NavigationLink href="/account" variant="quiet">
            {messages.account.title}
          </NavigationLink>
          {headingAction}
        </HeadingActions>
      </PageHeading>
      <LocalImportNotice />
      {actionError}
      {archiveError}
      <ArchiveStatus aria-live="polite">{archiveStatus}</ArchiveStatus>
      {renderContent()}
      <ArchivedBinders binders={archived} renderTile={renderTile} />
    </Page>
  );
};
