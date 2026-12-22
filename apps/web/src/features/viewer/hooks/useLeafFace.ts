import { createContext, useContext } from 'react';

import type { LeafFaceSurface } from '../types/viewer';

export const LeafFaceContext = createContext<LeafFaceSurface | null>(null);

export const useLeafFace = (): LeafFaceSurface => {
  const surface = useContext(LeafFaceContext);
  if (!surface) throw new Error('useLeafFace requires a leaf');
  return surface;
};
