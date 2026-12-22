const SPEED = 6;
const SNAP_DISTANCE = 0.002;

export const stepToward = (current: number, target: number, seconds: number): number => {
  const next = target + (current - target) * Math.exp(-SPEED * seconds);
  return Math.abs(target - next) < SNAP_DISTANCE ? target : next;
};
