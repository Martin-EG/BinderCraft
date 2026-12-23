import type { PageFace } from '@bindercraft/domain';
import { getPocketNumber, listPocketPositions } from '@bindercraft/domain';
import type { CropPlan, PocketGridGeometry, PocketPosition } from '@bindercraft/geometry';
import { getFaceSize, getPocketRect, toRelativeRect } from '@bindercraft/geometry';
import { PocketCard } from '@features/binder/components/common/PocketCard';
import { useCardName } from '@features/binder/hooks/useCardName';
import { useMessages } from '@i18n/useMessages';

import { findArtworkAt } from '../data/findArtworkAt';
import type { FaceArtwork } from '../types/design';
import type { EditedLayer } from '../types/layer';
import { ArtPocket, FaceSurface } from './ArtworkFace.styles';
import { LayeredInsert } from './LayeredInsert';
import { TakenPocket } from './TakenPocket';

interface ArtworkFaceProps {
  readonly artworks: readonly FaceArtwork[];
  readonly designId: string;
  readonly face: PageFace;
  readonly geometry: PocketGridGeometry;
  readonly layers: readonly EditedLayer[];
  readonly leafNumber: number;
  readonly onOpen: (designId: string) => void;
  readonly onToggle: (position: PocketPosition) => void;
  readonly plan: CropPlan | null;
  readonly region: readonly PocketPosition[];
}

export const ArtworkFace = ({
  artworks,
  designId,
  face,
  geometry,
  layers,
  leafNumber,
  onOpen,
  onToggle,
  plan,
  region,
}: ArtworkFaceProps) => {
  const messages = useMessages();
  const getCardName = useCardName();
  const faceSize = getFaceSize(geometry);
  const hasArtwork = layers.some(({ isVisible }) => isVisible);
  const others = artworks.filter(({ design }) => design.id !== designId);

  const renderPocket = (position: PocketPosition) => {
    const isHere = (other: PocketPosition): boolean =>
      other.row === position.row && other.column === position.column;
    const number = getPocketNumber(geometry, position);
    const other = findArtworkAt(others, position);
    if (other) {
      return (
        <TakenPocket
          artwork={other}
          artworkNumber={artworks.indexOf(other) + 1}
          face={face}
          geometry={geometry}
          key={number}
          onOpen={() => onOpen(other.design.id)}
          position={position}
        />
      );
    }
    const placement = face.placements.find((candidate) => isHere(candidate.position));
    const cropWindow = plan?.windows.find((candidate) => isHere(candidate.position));
    const isIncluded = region.some(isHere);

    const getLabel = (): string => {
      if (placement) {
        return messages.artwork.pocketReserved(number, getCardName(placement.cardId));
      }
      return isIncluded
        ? messages.artwork.pocketIncluded(number)
        : messages.artwork.pocketExcluded(number);
    };

    const getContent = () => {
      if (placement) {
        return <PocketCard aperture={geometry.aperture} cardId={placement.cardId} />;
      }
      if (!plan || !cropWindow || !hasArtwork) return number;
      return (
        <LayeredInsert
          aperture={geometry.aperture}
          cropWindow={cropWindow}
          layers={layers}
          masterMm={plan.masterMm}
        />
      );
    };

    return (
      <ArtPocket
        $rect={toRelativeRect(getPocketRect(geometry, position), faceSize)}
        aria-label={getLabel()}
        aria-pressed={isIncluded}
        key={number}
        onClick={() => onToggle(position)}
        type="button"
      >
        {getContent()}
      </ArtPocket>
    );
  };

  return (
    <FaceSurface
      $size={faceSize}
      aria-label={messages.workspace.face(leafNumber, face.side)}
      role="group"
    >
      {listPocketPositions(geometry).map(renderPocket)}
    </FaceSurface>
  );
};
