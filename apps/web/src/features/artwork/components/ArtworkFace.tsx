import type { PageFace } from '@bindercraft/domain';
import { getPocketNumber, listPocketPositions } from '@bindercraft/domain';
import type {
  ArtworkFraming,
  CropPlan,
  PocketGridGeometry,
  PocketPosition,
} from '@bindercraft/geometry';
import { getFaceSize, getPocketRect, toRelativeRect } from '@bindercraft/geometry';
import { CardFace } from '@features/binder/components/common/CardFace';
import { useCardName } from '@features/binder/hooks/useCardName';
import { messages } from '@i18n/messages';

import { findArtworkAt } from '../data/findArtworkAt';
import type { ArtworkImage } from '../types/artwork';
import type { FaceArtwork } from '../types/design';
import { ArtPocket, FaceSurface } from './ArtworkFace.styles';
import { InsertPreview } from './InsertPreview';
import { TakenPocket } from './TakenPocket';

interface ArtworkFaceProps {
  readonly artworks: readonly FaceArtwork[];
  readonly designId: string;
  readonly face: PageFace;
  readonly framing: ArtworkFraming;
  readonly geometry: PocketGridGeometry;
  readonly image: ArtworkImage | null;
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
  framing,
  geometry,
  image,
  leafNumber,
  onOpen,
  onToggle,
  plan,
  region,
}: ArtworkFaceProps) => {
  const getCardName = useCardName();
  const faceSize = getFaceSize(geometry);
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
        return (
          <CardFace cardId={placement.cardId} name={getCardName(placement.cardId)} />
        );
      }
      if (!plan || !cropWindow || !image) return number;
      return (
        <InsertPreview
          aperture={geometry.aperture}
          cropWindow={cropWindow}
          framing={framing}
          image={image}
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
