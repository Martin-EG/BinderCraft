import type { ReactNode } from 'react';

import type { Binder } from '@bindercraft/domain';
import { messages } from '@i18n/messages';

import { ArchiveContent, ArchiveDetails, ArchiveSummary } from './ArchivedBinders.styles';
import { BinderGrid } from './BinderLibrary.styles';

interface ArchivedBindersProps {
  readonly binders: readonly Binder[];
  readonly renderTile: (binder: Binder) => ReactNode;
}

export const ArchivedBinders = ({ binders, renderTile }: ArchivedBindersProps) => {
  if (binders.length === 0) return null;

  return (
    <ArchiveDetails>
      <ArchiveSummary>{messages.library.archivedTitle(binders.length)}</ArchiveSummary>
      <ArchiveContent>
        <p>{messages.library.archivedDescription}</p>
        <BinderGrid>{binders.map(renderTile)}</BinderGrid>
      </ArchiveContent>
    </ArchiveDetails>
  );
};
