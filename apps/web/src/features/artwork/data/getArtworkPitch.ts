import type { PocketGridGeometry, PointMm } from '@bindercraft/geometry';
import type { GapMode } from '@bindercraft/print';
import { standardInsertProfile } from '@bindercraft/print';

export const getArtworkPitch = (
  gapMode: GapMode,
  geometry: PocketGridGeometry,
): PointMm => {
  const { trim } = standardInsertProfile;
  return gapMode === 'compensated' ? geometry.pitch : { x: trim.width, y: trim.height };
};
