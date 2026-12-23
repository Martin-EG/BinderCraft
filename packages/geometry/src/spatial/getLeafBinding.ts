import type { LeafStackPosition, SpinePoint } from '../types/spatial';
import { getSpineWidth } from './getSpineWidth';

const OPEN_INSET = 0.55;

export const getLeafBinding = ({
  closure,
  leafCount,
  leafIndex,
  leafPitch,
  progress,
}: LeafStackPosition): SpinePoint => {
  const halfSpine = getSpineWidth(leafCount, leafPitch) / 2;
  const inset = OPEN_INSET + (1 - OPEN_INSET) * closure;
  const turn = Math.PI * progress;
  const rightHeight = (leafCount - leafIndex - 0.5) * leafPitch;
  const leftHeight = (leafIndex + 0.5) * leafPitch;

  return {
    x: Math.cos(turn) * halfSpine * inset,
    z: rightHeight + (leftHeight - rightHeight) * progress + Math.sin(turn) * halfSpine,
  };
};
