'use client';

import { EmptyState } from '@bindercraft/shared/ui';
import { NavigationLink } from '@features/binder/components/common/NavigationLink';
import { Page } from '@features/binder/components/common/Page.styles';
import { useSavedBinder } from '@features/binder/hooks/useSavedBinder';
import { useMessages } from '@i18n/useMessages';

import { useBinderArtwork } from '../hooks/useBinderArtwork';
import { ArtworkLoading } from './ArtworkLoading';
import { DesignLoadError } from './DesignLoadError';
import { FaceEditor } from './FaceEditor';

interface ArtworkWorkspaceProps {
  readonly binderId: string;
  readonly faceId: string;
}

export const ArtworkWorkspace = ({ binderId, faceId }: ArtworkWorkspaceProps) => {
  const messages = useMessages();
  const { data: binder, isError } = useSavedBinder(binderId);
  const artwork = useBinderArtwork(binderId);
  const isLoading = (binder === undefined && !isError) || artwork.isLoading;
  if (isLoading) return <ArtworkLoading />;

  const leafIndex =
    binder?.leaves.findIndex(({ back, front }) => [front.id, back.id].includes(faceId)) ??
    -1;
  const leaf = binder?.leaves[leafIndex];
  if (binder && leaf) {
    if (artwork.hasError) return <DesignLoadError binderId={binder.id} />;
    const face = leaf.front.id === faceId ? leaf.front : leaf.back;
    return (
      <FaceEditor
        artworks={artwork.getArtworks(faceId)}
        binder={binder}
        face={face}
        key={faceId}
        leafNumber={leafIndex + 1}
      />
    );
  }

  const problem = binder
    ? {
        title: messages.artwork.faceMissing,
        description: messages.artwork.faceMissingDescription,
      }
    : {
        title: messages.workspace.missingTitle,
        description: messages.workspace.missingDescription,
      };

  const href = binder ? `/binders/${binder.id}` : '/';
  const linkLabel = binder ? messages.artwork.back : messages.workspace.back;
  return (
    <Page>
      <EmptyState
        action={<NavigationLink href={href}>{linkLabel}</NavigationLink>}
        {...problem}
      />
    </Page>
  );
};
