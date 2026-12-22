import type { PageFace } from '@bindercraft/domain';
import { getPocketNumber } from '@bindercraft/domain';
import type { PocketGridGeometry, PocketPosition } from '@bindercraft/geometry';
import { getFaceSize, getPocketRect, toRelativeRect } from '@bindercraft/geometry';
import { CardFace } from '@features/binder/components/common/CardFace';
import { useCardName } from '@features/binder/hooks/useCardName';
import { messages } from '@i18n/messages';

import type { FaceArtwork } from '../types/design';
import { MutedPocket } from './ArtworkFace.styles';
import { renderPlacedArtwork } from './renderPlacedArtwork';

interface TakenPocketProps {
  readonly artwork: FaceArtwork;
  readonly artworkNumber: number;
  readonly face: PageFace;
  readonly geometry: PocketGridGeometry;
  readonly onOpen: () => void;
  readonly position: PocketPosition;
}

export const TakenPocket = ({
  artwork,
  artworkNumber,
  face,
  geometry,
  onOpen,
  position,
}: TakenPocketProps) => {
  const getCardName = useCardName();
  const placement = face.placements.find(
    (candidate) =>
      candidate.position.row === position.row &&
      candidate.position.column === position.column,
  );
  const content = placement ? (
    <CardFace cardId={placement.cardId} name={getCardName(placement.cardId)} />
  ) : (
    renderPlacedArtwork(artwork, face, geometry, position)
  );

  return (
    <MutedPocket
      $rect={toRelativeRect(getPocketRect(geometry, position), getFaceSize(geometry))}
      aria-label={messages.artwork.pocketTaken(
        getPocketNumber(geometry, position),
        artworkNumber,
      )}
      onClick={onOpen}
      type="button"
    >
      {content}
    </MutedPocket>
  );
};
