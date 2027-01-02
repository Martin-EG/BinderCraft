'use client';

import { EmptyState, Page } from '@bindercraft/shared/ui';
import { ArtworkLoading } from '@features/artwork/components/ArtworkLoading';
import { DesignLoadError } from '@features/artwork/components/DesignLoadError';
import { FaceEditor } from '@features/artwork/components/FaceEditor';
import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { NavigationLink } from '@features/common/components/NavigationLink';
import { useMessages } from '@i18n/useMessages';

import { useSavedBinder } from '../../hooks/useSavedBinder';
import { MissingBinder } from '../workspace/MissingBinder';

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

  if (binder === null) return <MissingBinder />;

  const problem = binder
    ? {
        title: messages.artwork.faceMissing,
        description: messages.artwork.faceMissingDescription,
      }
    : {
        title: messages.workspace.errorTitle,
        description: messages.workspace.errorDescription,
      };
  const href = binder ? `/binders/${binder.id}` : '/binders';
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
