import { useMemo } from 'react';

import type { RectMm } from '@bindercraft/geometry';
import { getCardTone } from '@features/binder/data/getCardTone';
import { useCardName } from '@features/binder/hooks/useCardName';

import { cardSize } from '../data/cardSize';
import { drawCard } from '../data/drawCard';
import { useCanvasTexture } from '../hooks/useCanvasTexture';
import { useSceneColors } from '../hooks/useSceneColors';
import { BentMesh } from './BentMesh';

interface CardMeshProps {
  readonly cardId: string;
  readonly pocket: RectMm;
}

const OFFSET_MM = 0.3;
const THICKNESS_MM = 0.4;
const EDGE_MATERIALS = [0, 1, 2, 3, 5];

export const CardMesh = ({ cardId, pocket }: CardMeshProps) => {
  const colors = useSceneColors();
  const name = useCardName()(cardId);
  const canvas = useMemo(
    () => drawCard(name, getCardTone(cardId), colors),
    [cardId, colors, name],
  );
  const texture = useCanvasTexture(canvas);
  const rect = {
    ...cardSize,
    x: pocket.x + (pocket.width - cardSize.width) / 2,
    y: pocket.y + (pocket.height - cardSize.height) / 2,
  };
  const edgeElements = EDGE_MATERIALS.map((index) => (
    <meshStandardMaterial
      attach={`material-${index}`}
      color={colors.binder.gloss}
      key={index}
    />
  ));

  return (
    <BentMesh name="card" offset={OFFSET_MM} rect={rect} thickness={THICKNESS_MM}>
      {edgeElements}
      <meshStandardMaterial attach="material-4" map={texture} roughness={0.6} />
    </BentMesh>
  );
};
