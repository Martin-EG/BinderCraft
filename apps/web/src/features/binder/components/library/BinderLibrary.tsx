'use client';

import type { Binder } from '@bindercraft/domain';
import { EmptyState } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { useBinders } from '../../hooks/useBinders';
import { useLibraryActions } from '../../hooks/useLibraryActions';
import { NavigationLink } from '../common/NavigationLink';
import { Notice, Page, PageHeading, PageTitle } from '../common/Page.styles';
import { BinderGrid } from './BinderLibrary.styles';
import { BinderTile } from './BinderTile';
import { LocalImportNotice } from './LocalImportNotice';

export const BinderLibrary = () => {
  const { data: binders, isError } = useBinders();
  const { duplicate, hasError, remove, rename } = useLibraryActions();
  const createLink = (
    <NavigationLink href="/binders/new">{messages.library.create}</NavigationLink>
  );
  const hasBinders = binders !== undefined && binders.length > 0;

  const renderTile = (binder: Binder) => (
    <li key={binder.id}>
      <BinderTile
        binder={binder}
        onDelete={() => remove(binder.id)}
        onDuplicate={() =>
          duplicate({ binder, name: messages.library.copyName(binder.name) })
        }
        onRename={(name) => rename({ binder, name })}
      />
    </li>
  );

  const renderContent = () => {
    if (isError) return <Notice role="alert">{messages.library.error}</Notice>;
    if (!binders) return <p role="status">{messages.common.loading}</p>;
    if (hasBinders) return <BinderGrid>{binders.map(renderTile)}</BinderGrid>;
    return (
      <EmptyState
        action={createLink}
        description={messages.library.emptyDescription}
        title={messages.library.emptyTitle}
      />
    );
  };

  const headingAction = hasBinders ? createLink : null;
  const actionError = hasError ? (
    <Notice role="alert">{messages.library.actionError}</Notice>
  ) : null;

  return (
    <Page>
      <PageHeading>
        <PageTitle>{messages.library.title}</PageTitle>
        {headingAction}
      </PageHeading>
      <LocalImportNotice />
      {actionError}
      {renderContent()}
    </Page>
  );
};
