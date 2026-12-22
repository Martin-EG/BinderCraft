import { useEffect, useMemo } from 'react';
import type { BufferGeometry } from 'three';

import type { FlatGeometryInput } from '../data/createFlatGeometry';
import { createFlatGeometry } from '../data/createFlatGeometry';

export const useFlatGeometry = (input: FlatGeometryInput): BufferGeometry => {
  // Callers build this input while rendering, so its values identify the geometry.
  const key = JSON.stringify(input);
  const geometry = useMemo(
    () => createFlatGeometry(JSON.parse(key) as FlatGeometryInput),
    [key],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
};
