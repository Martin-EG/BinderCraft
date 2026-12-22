import type { BinderMotion, MotionTarget } from '../types/viewer';
import { stepToward } from './stepToward';

const LONGEST_ANIMATED_TURN = 2;

const skipDistantLeaves = (position: number, target: number): number =>
  Math.abs(target - position) > LONGEST_ANIMATED_TURN
    ? target - Math.sign(target - position)
    : position;

export const advanceMotion = (
  motion: BinderMotion,
  { isOpen, isReduced, spreadIndex }: MotionTarget,
  seconds: number,
): boolean => {
  const step = (current: number, target: number) =>
    isReduced ? target : stepToward(current, target, seconds);
  const closureTarget = isOpen ? 0 : 1;

  if (motion.dragPosition !== null) {
    motion.position = motion.dragPosition;
    return false;
  }
  // The cover carries the turned leaves, so pages settle before it moves.
  if (motion.closure === 0 && motion.position !== spreadIndex) {
    motion.position = step(skipDistantLeaves(motion.position, spreadIndex), spreadIndex);
    return motion.position !== spreadIndex || !isOpen;
  }
  motion.closure = step(motion.closure, closureTarget);
  return motion.closure !== closureTarget || (isOpen && motion.position !== spreadIndex);
};
