import type { PointerSpot } from '../types/viewer';

const TAP_DISTANCE_PX = 8;

export const isBeyondTap = (start: PointerSpot, current: PointerSpot): boolean =>
  Math.hypot(current.clientX - start.clientX, current.clientY - start.clientY) >
  TAP_DISTANCE_PX;
