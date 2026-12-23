import type { PointMm } from '@bindercraft/geometry';

interface SlideInput {
  readonly direction: 1 | -1;
  readonly pocketHeight: number;
  readonly progress: number;
  readonly turn: number;
}

const START_SHARE = 0.7;
const LIFT_LIMIT_MM = 8;
const LIFT_SLOPE = 0.5;

export const getSlideOffset = ({
  direction,
  pocketHeight,
  progress,
  turn,
}: SlideInput): PointMm & { readonly z: number } => {
  const y = pocketHeight * START_SHARE * (1 - progress) ** 3;
  // The lift keeps the card in front of the pocket above until it has passed it.
  const lift = Math.min(LIFT_LIMIT_MM, y * LIFT_SLOPE) * direction;
  const angle = Math.PI * turn;
  return { x: -Math.sin(angle) * lift, y, z: Math.cos(angle) * lift };
};
