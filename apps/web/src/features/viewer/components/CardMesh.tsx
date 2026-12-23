import { useMemo } from 'react';

import type { RectMm } from '@bindercraft/geometry';
import { CARD_THICKNESS_MM, centerRect } from '@bindercraft/geometry';
import { cardSize } from '@features/cards/data/cardSize';
import { getCardTone } from '@features/cards/data/getCardTone';
import { useCardImageUrls } from '@features/cards/hooks/useCardImageUrls';
import { useCardLookup } from '@features/cards/hooks/useCardLookup';
import { useCardName } from '@features/cards/hooks/useCardName';

import { drawCard } from '../data/drawCard';
import { useArtworkTexture } from '../hooks/useArtworkTexture';
import { useCanvasTexture } from '../hooks/useCanvasTexture';
import { useLeafFace } from '../hooks/useLeafFace';
import { useSceneColors } from '../hooks/useSceneColors';
import { BentMesh } from './BentMesh';

interface CardMeshProps {
  readonly cardId: string;
  readonly pocket: RectMm;
}

const EDGE_MATERIALS = [0, 1, 2, 3, 5];

export const CardMesh = ({ cardId, pocket }: CardMeshProps) => {
  const { depths } = useLeafFace();
  const colors = useSceneColors();
  const name = useCardName()(cardId);
  const { urls: imageUrls } = useCardImageUrls(useCardLookup()(cardId));
  const canvas = useMemo(
    () => drawCard(name, getCardTone(cardId), colors),
    [cardId, colors, name],
  );
  const drawnTexture = useCanvasTexture(canvas);
  const imageTexture = useArtworkTexture(imageUrls?.large ?? null);
  const texture = imageTexture ?? drawnTexture;
  const edgeElements = EDGE_MATERIALS.map((index) => (
    <meshStandardMaterial
      attach={`material-${index}`}
      color={colors.binder.gloss}
      key={index}
    />
  ));

  return (
    <BentMesh
      name="card"
      offset={depths.card}
      rect={centerRect(cardSize, pocket)}
      thickness={CARD_THICKNESS_MM}
    >
      {edgeElements}
      <meshStandardMaterial
        alphaTest={0.5}
        attach="material-4"
        key={texture.uuid}
        map={texture}
        roughness={0.6}
      />
    </BentMesh>
  );
};
