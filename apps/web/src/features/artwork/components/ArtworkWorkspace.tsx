'use client';

import { EmptyState } from '@bindercraft/shared/ui';
import { NavigationLink } from '@features/binder/components/common/NavigationLink';
import { Page } from '@features/binder/components/common/Page.styles';
import { useSavedBinder } from '@features/binder/hooks/useSavedBinder';
import { messages } from '@i18n/messages';

import { ArtworkEditor } from './ArtworkEditor';

interface ArtworkWorkspaceProps {
  readonly binderId: string;
  readonly faceId: string;
}

export const ArtworkWorkspace = ({ binderId, faceId }: ArtworkWorkspaceProps) => {
  const { data: binder, isError } = useSavedBinder(binderId);

  if (binder === undefined && !isError) {
    return (
      <Page>
        <p role="status">{messages.common.loading}</p>
      </Page>
    );
  }

  const leafIndex =
    binder?.leaves.findIndex(({ back, front }) => [front.id, back.id].includes(faceId)) ??
    -1;
  const leaf = binder?.leaves[leafIndex];
  if (!binder || !leaf) {
    const title = binder ? messages.artwork.faceMissing : messages.workspace.missingTitle;
    const description = binder
      ? messages.artwork.faceMissingDescription
      : messages.workspace.missingDescription;
    const href = binder ? `/binders/${binder.id}` : '/';
    const linkLabel = binder ? messages.artwork.back : messages.workspace.back;
    return (
      <Page>
        <EmptyState
          action={<NavigationLink href={href}>{linkLabel}</NavigationLink>}
          description={description}
          title={title}
        />
      </Page>
    );
  }

  const face = leaf.front.id === faceId ? leaf.front : leaf.back;
  return <ArtworkEditor binder={binder} face={face} leafNumber={leafIndex + 1} />;
};
