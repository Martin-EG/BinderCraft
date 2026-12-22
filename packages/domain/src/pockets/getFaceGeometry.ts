import type { PocketGridGeometry } from '@bindercraft/geometry';

import type { FaceSide } from '../types/binder';

export const getFaceGeometry = (
  geometry: PocketGridGeometry,
  side: FaceSide,
): PocketGridGeometry => {
  if (side === 'front') return geometry;
  const { margin } = geometry;
  return {
    ...geometry,
    margin: { ...margin, left: margin.right, right: margin.left },
  };
};
