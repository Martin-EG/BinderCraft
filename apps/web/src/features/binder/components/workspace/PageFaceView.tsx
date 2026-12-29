import type { PageFace } from '@bindercraft/domain';
import {
  getFaceGeometry,
  getPocketNumber,
  isSameAddress,
  listPocketPositions,
} from '@bindercraft/domain';
import type { PocketPosition } from '@bindercraft/geometry';
import { getFaceSize, getPocketRect, toRelativeRect } from '@bindercraft/geometry';
import { renderPlacedArtwork } from '@features/artwork/components/renderPlacedArtwork';
import { findArtworkAt } from '@features/artwork/data/findArtworkAt';
import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { useCardName } from '@features/cards/hooks/useCardName';
import { useGroupSelection } from '@features/workspace/hooks/useGroupSelection';
import { usePlacementSelection } from '@features/workspace/hooks/usePlacementSelection';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

import { usePickerTarget } from '../../hooks/usePickerTarget';
import { FaceSurface } from './PageFaceView.styles';
import { Pocket } from './Pocket';
import { ReadOnlyPocket } from './ReadOnlyPocket';

interface PageFaceViewProps {
  readonly face: PageFace;
  readonly leafNumber: number;
}

export const PageFaceView = ({ face, leafNumber }: PageFaceViewProps) => {
  const messages = useMessages();
  const { binder, isReadOnly, template } = useWorkspaceBinder();
  const { getArtworks, isLoading } = useBinderArtwork(binder.id);
  const artworks = getArtworks(face.id);
  const geometry = getFaceGeometry(template.geometry, face.side);
  const { activatePocket, clear, select, selectedAddresses } = usePlacementSelection();
  const { isGroup } = useGroupSelection();
  const { target } = usePickerTarget();
  const getCardName = useCardName();
  const faceSize = getFaceSize(geometry);
  const fit = { aperture: geometry.aperture, protector: template.leaf.protector };

  const renderPocket = (position: PocketPosition) => {
    const artwork = findArtworkAt(artworks, position);
    const address = { faceId: face.id, position };
    const placement = face.placements.find((candidate) =>
      isSameAddress(address, { faceId: face.id, position: candidate.position }),
    );
    const card = placement
      ? { id: placement.cardId, name: getCardName(placement.cardId) }
      : null;

    const content = {
      artwork: artwork && renderPlacedArtwork(artwork, face, geometry, position),
      card,
      fit,
      isLoading,
      number: getPocketNumber(geometry, position),
      rect: toRelativeRect(getPocketRect(geometry, position), faceSize),
    };
    const key = `${position.row}-${position.column}`;
    if (isReadOnly) {
      return (
        <ReadOnlyPocket {...content} key={key} onOpen={() => activatePocket(address)} />
      );
    }

    return (
      <Pocket
        {...content}
        canDrag={!isGroup}
        isSelected={selectedAddresses.some((selected) =>
          isSameAddress(selected, address),
        )}
        isTarget={target !== null && isSameAddress(target, address)}
        key={key}
        onActivate={() => activatePocket(address)}
        onDragEnd={clear}
        onDragStart={() => select({ kind: 'pocket', address })}
      />
    );
  };

  return (
    <FaceSurface
      $size={faceSize}
      aria-busy={isLoading}
      aria-label={messages.workspace.face(leafNumber, face.side)}
      role="group"
    >
      {listPocketPositions(geometry).map(renderPocket)}
    </FaceSurface>
  );
};
