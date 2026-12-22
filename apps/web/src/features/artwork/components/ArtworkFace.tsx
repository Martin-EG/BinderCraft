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

import type { ArtworkImage } from '../types/artwork';
import { ArtPocket, FaceSurface } from './ArtworkFace.styles';
import { InsertPreview } from './InsertPreview';

interface ArtworkFaceProps {
  readonly face: PageFace;
  readonly framing: ArtworkFraming;
  readonly geometry: PocketGridGeometry;
  readonly image: ArtworkImage | null;
  readonly leafNumber: number;
  readonly onToggle: (position: PocketPosition) => void;
  readonly plan: CropPlan | null;
  readonly region: readonly PocketPosition[];
}

export const ArtworkFace = ({
  face,
  framing,
  geometry,
  image,
  leafNumber,
  onToggle,
  plan,
  region,
}: ArtworkFaceProps) => {
  const getCardName = useCardName();
  const faceSize = getFaceSize(geometry);

  const renderPocket = (position: PocketPosition) => {
    const isHere = (other: PocketPosition): boolean =>
      other.row === position.row && other.column === position.column;
    const number = getPocketNumber(geometry, position);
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
