import type { PointMm } from '@bindercraft/geometry';

const SNAP_STEP = 45;
const SNAP_TOLERANCE = 4;

const getAngle = (point: PointMm, center: PointMm): number =>
  (Math.atan2(point.y - center.y, point.x - center.x) * 180) / Math.PI;

const normalize = (degrees: number): number => {
  const turned = (((degrees + 180) % 360) + 360) % 360;
  return turned - 180;
};

interface RotationDrag {
  readonly center: PointMm;
  readonly canSnap: boolean;
  readonly current: PointMm;
  readonly initial: number;
  readonly start: PointMm;
}

export const getDraggedRotation = ({
  canSnap,
  center,
  current,
  initial,
  start,
}: RotationDrag): number => {
  const degrees = initial + getAngle(current, center) - getAngle(start, center);
  const step = Math.round(degrees / SNAP_STEP) * SNAP_STEP;
  const isNear = canSnap && Math.abs(degrees - step) <= SNAP_TOLERANCE;
  return normalize(isNear ? step : Math.round(degrees));
};
