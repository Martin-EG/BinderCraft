'use client';

import { EmptyState } from '@bindercraft/shared/ui';
import { NavigationLink } from '@features/binder/components/common/NavigationLink';
import { Page } from '@features/binder/components/common/Page.styles';
import { useSavedBinder } from '@features/binder/hooks/useSavedBinder';
import { messages } from '@i18n/messages';

import { useSavedDesign } from '../hooks/useSavedDesign';
import { ArtworkEditor } from './ArtworkEditor';

interface ArtworkWorkspaceProps {
  readonly binderId: string;
  readonly faceId: string;
}

export const ArtworkWorkspace = ({ binderId, faceId }: ArtworkWorkspaceProps) => {
  const { data: binder, isError } = useSavedBinder(binderId);
  const { data: saved, isError: hasDesignError } = useSavedDesign(binderId, faceId);
  const isLoading =
    (binder === undefined && !isError) || (saved === undefined && !hasDesignError);

  if (isLoading) {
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
  if (binder && leaf && saved !== undefined) {
    const face = leaf.front.id === faceId ? leaf.front : leaf.back;
    return (
      <ArtworkEditor
        binder={binder}
        face={face}
        leafNumber={leafIndex + 1}
        saved={saved}
      />
    );
  }

  const getProblem = () => {
    if (!binder) {
      return {
        title: messages.workspace.missingTitle,
        description: messages.workspace.missingDescription,
      };
    }
    return leaf
      ? {
          title: messages.artwork.designError,
          description: messages.artwork.designErrorDescription,
        }
      : {
          title: messages.artwork.faceMissing,
          description: messages.artwork.faceMissingDescription,
        };
  };

  const href = binder ? `/binders/${binder.id}` : '/';
  const linkLabel = binder ? messages.artwork.back : messages.workspace.back;
  return (
    <Page>
      <EmptyState
        action={<NavigationLink href={href}>{linkLabel}</NavigationLink>}
        {...getProblem()}
      />
    </Page>
  );
};
