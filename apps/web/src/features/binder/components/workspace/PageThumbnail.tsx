import type { PageFace } from '@bindercraft/domain';
import { getFaceGeometry, isSameAddress, listPocketPositions } from '@bindercraft/domain';
import type { PocketPosition } from '@bindercraft/geometry';
import { getFaceSize, getPocketRect, toRelativeRect } from '@bindercraft/geometry';
import { renderPlacedArtwork } from '@features/artwork/components/renderPlacedArtwork';
import { findArtworkAt } from '@features/artwork/data/findArtworkAt';
import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { CardImage } from '@features/cards/components/CardImage';
import { getCardTone } from '@features/cards/data/getCardTone';
import { useCardLookup } from '@features/cards/hooks/useCardLookup';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';

import { ThumbnailCard, ThumbnailPage } from './PageThumbnail.styles';
import { PocketFrame } from './Pocket.styles';

interface PageThumbnailProps {
  readonly face: PageFace | null;
}

export const PageThumbnail = ({ face }: PageThumbnailProps) => {
  const { binder, template } = useWorkspaceBinder();
  const { getArtworks } = useBinderArtwork(binder.id);
  const findCard = useCardLookup();
  if (!face) return <ThumbnailPage $isBlank $size={getFaceSize(template.geometry)} />;

  const geometry = getFaceGeometry(template.geometry, face.side);
  const faceSize = getFaceSize(geometry);
  const artworks = getArtworks(face.id);

  const renderContent = (position: PocketPosition) => {
    const address = { faceId: face.id, position };
    const placement = face.placements.find((candidate) =>
      isSameAddress(address, { faceId: face.id, position: candidate.position }),
    );
    if (placement) {
      const { cardId } = placement;
      return (
        <CardImage
          card={findCard(cardId)}
          fallback={<ThumbnailCard $tone={getCardTone(cardId)} />}
          size="small"
        />
      );
    }
    const artwork = findArtworkAt(artworks, position);
    return artwork && renderPlacedArtwork(artwork, face, geometry, position);
  };

  const pocketElements = listPocketPositions(geometry).map((position) => (
    <PocketFrame
      $rect={toRelativeRect(getPocketRect(geometry, position), faceSize)}
      as="span"
      key={`${position.row}-${position.column}`}
    >
      {renderContent(position)}
    </PocketFrame>
  ));

  return <ThumbnailPage $size={faceSize}>{pocketElements}</ThumbnailPage>;
};
