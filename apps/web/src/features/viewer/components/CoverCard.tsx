import type { RectMm, SizeMm } from '@bindercraft/geometry';
import { centerRect } from '@bindercraft/geometry';
import { cardSize } from '@features/cards/data/cardSize';
import { cardSlot } from '@features/cards/data/cardSlot';

import { useCardTexture } from '../hooks/useCardTexture';

interface CoverCardProps {
  readonly cardId: string;
  readonly coverSize: SizeMm;
  readonly slot: RectMm;
}

const LIFT_MM = 0.3;

export const CoverCard = ({ cardId, coverSize, slot }: CoverCardProps) => {
  const texture = useCardTexture(cardId);
  const scale = slot.width / cardSlot.width;
  const { height, width, x, y } = centerRect(
    { width: cardSize.width * scale, height: cardSize.height * scale },
    slot,
  );

  return (
    <mesh
      name="cover-card"
      position={[
        x + width / 2 - coverSize.width / 2,
        coverSize.height / 2 - y - height / 2,
        LIFT_MM,
      ]}
    >
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial
        alphaTest={0.5}
        key={texture.uuid}
        map={texture}
        roughness={0.6}
      />
    </mesh>
  );
};
