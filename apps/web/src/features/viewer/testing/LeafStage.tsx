import type { ReactNode } from 'react';

import { testTemplate } from '@bindercraft/domain/testing';
import { getFaceSize, getLeafDepths } from '@bindercraft/geometry';

import { LeafFaceContext } from '../hooks/useLeafFace';

const surface = {
  depths: getLeafDepths({ protector: null }),
  faceSize: getFaceSize(testTemplate.geometry),
  getProgress: () => 0,
  maxBend: 0.5,
  side: 'front' as const,
};

export const LeafStage = ({ children }: { readonly children: ReactNode }) => (
  <LeafFaceContext value={surface}>{children}</LeafFaceContext>
);
