import { invalidate } from '@react-three/fiber';

import type { BinderMotion } from '../types/viewer';

export const dragPage = (motion: BinderMotion, position: number | null): void => {
  motion.dragPosition = position;
  invalidate();
};
