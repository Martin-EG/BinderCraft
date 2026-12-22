import type { Object3D } from 'three';

import { getCoverPose } from '@bindercraft/geometry';

export const placeOnCover = (
  object: Object3D,
  part: 'board' | 'spine',
  spineWidth: number,
  closure: number,
): void => {
  const { angle, x, z } = getCoverPose(spineWidth, closure)[part];
  object.position.set(x, 0, z);
  object.rotation.y = angle;
};
