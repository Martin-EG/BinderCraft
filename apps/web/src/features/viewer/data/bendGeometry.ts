import type { BufferAttribute, BufferGeometry } from 'three';

import type { FaceSide } from '@bindercraft/domain';
import { bendLeafPoint } from '@bindercraft/geometry';

interface FlatAttributes {
  readonly flatNormals: BufferAttribute;
  readonly flatPositions: BufferAttribute;
}

export const bendGeometry = (
  geometry: BufferGeometry,
  side: FaceSide,
  leafWidth: number,
  progress: number,
  maxBend: number,
): void => {
  const { flatNormals, flatPositions } = geometry.userData as FlatAttributes;
  const normals = geometry.getAttribute('normal');
  const positions = geometry.getAttribute('position');
  const direction = side === 'front' ? 1 : -1;

  for (let index = 0; index < positions.count; index += 1) {
    const flatX = flatPositions.getX(index);
    const distance = side === 'front' ? flatX : leafWidth - flatX;
    const offset = flatPositions.getZ(index) * direction;
    const { angle, x, z } = bendLeafPoint(
      { distance, offset },
      leafWidth,
      progress,
      maxBend,
    );
    positions.setXYZ(index, x, flatPositions.getY(index), z);

    const along = flatNormals.getX(index) * direction;
    const outward = flatNormals.getZ(index) * direction;
    normals.setXYZ(
      index,
      along * Math.cos(angle) - outward * Math.sin(angle),
      flatNormals.getY(index),
      along * Math.sin(angle) + outward * Math.cos(angle),
    );
  }
  positions.needsUpdate = true;
  normals.needsUpdate = true;
  geometry.computeBoundingSphere();
};
