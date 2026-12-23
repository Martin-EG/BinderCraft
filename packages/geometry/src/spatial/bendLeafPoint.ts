import type { BentPoint, LeafPoint } from '../types/spatial';

const FLAT_CURVATURE = 1e-9;

export const bendLeafPoint = (
  { distance, offset }: LeafPoint,
  leafWidth: number,
  progress: number,
  maxBend: number,
): BentPoint => {
  const turn = Math.PI * progress;
  const bend = maxBend * Math.sin(turn);
  const bindingAngle = turn + bend;
  const curvature = (-2 * bend) / leafWidth;
  const angle = bindingAngle + curvature * distance;
  const isFlat = Math.abs(curvature) < FLAT_CURVATURE;
  const x = isFlat
    ? distance * Math.cos(bindingAngle)
    : (Math.sin(angle) - Math.sin(bindingAngle)) / curvature;
  const z = isFlat
    ? distance * Math.sin(bindingAngle)
    : (Math.cos(bindingAngle) - Math.cos(angle)) / curvature;

  return {
    angle,
    x: x - Math.sin(angle) * offset,
    z: z + Math.cos(angle) * offset,
  };
};
