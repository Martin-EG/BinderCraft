import { useMemo } from 'react';

import type { Binder } from '@bindercraft/domain';
import { getCoverCardId } from '@bindercraft/domain';
import type { SizeMm } from '@bindercraft/geometry';

import { COVER_THICKNESS_MM } from '../data/coverSize';
import { drawCover } from '../data/drawCover';
import { getCoverLayout } from '../data/getCoverLayout';
import { useCanvasTexture } from '../hooks/useCanvasTexture';
import { useSceneColors } from '../hooks/useSceneColors';
import { CoverCard } from './CoverCard';

interface CoverFrontProps {
  readonly binder: Binder;
  readonly size: SizeMm;
  readonly x: number;
}

const LIFT_MM = 0.2;

export const CoverFront = ({ binder, size, x }: CoverFrontProps) => {
  const colors = useSceneColors();
  const { coverColor, hasCoverTitle, name } = binder;
  const { height, width } = size;
  const cardId = getCoverCardId(binder);
  const hasCard = cardId !== null;
  const canvas = useMemo(() => {
    const coverSize = { height, width };
    const { hinge, title } = getCoverLayout(coverSize, {
      hasCard,
      hasTitle: hasCoverTitle,
    });
    return drawCover(
      { color: coverColor, hinge, size: coverSize, title: name, titleArea: title },
      colors,
    );
  }, [colors, coverColor, hasCard, hasCoverTitle, height, name, width]);
  const texture = useCanvasTexture(canvas);
  const { card } = getCoverLayout(size, { hasCard, hasTitle: hasCoverTitle });
  const cardElement =
    cardId && card ? <CoverCard cardId={cardId} coverSize={size} slot={card} /> : null;

  return (
    <group position={[x, 0, -COVER_THICKNESS_MM - LIFT_MM]} rotation={[0, Math.PI, 0]}>
      <mesh name="cover-front">
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial key={texture.uuid} map={texture} roughness={0.7} />
      </mesh>
      {cardElement}
    </group>
  );
};
