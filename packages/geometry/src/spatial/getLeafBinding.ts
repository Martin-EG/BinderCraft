import type { LeafStackPosition, SpinePoint } from '../types/spatial';
import { getSpineWidth } from './getSpineWidth';
import { LEAF_PITCH_MM } from './leafPitch';

const OPEN_INSET = 0.55;

export const getLeafBinding = ({
  closure,
  leafCount,
  leafIndex,
  progress,
}: LeafStackPosition): SpinePoint => {
  const halfSpine = getSpineWidth(leafCount) / 2;
  const inset = OPEN_INSET + (1 - OPEN_INSET) * closure;
  const turn = Math.PI * progress;
  const rightHeight = (leafCount - leafIndex - 0.5) * LEAF_PITCH_MM;
  const leftHeight = (leafIndex + 0.5) * LEAF_PITCH_MM;

  return {
    x: Math.cos(turn) * halfSpine * inset,
    z: rightHeight + (leftHeight - rightHeight) * progress + Math.sin(turn) * halfSpine,
  };
};
